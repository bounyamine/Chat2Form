import { GeminiError } from "@/lib/ai/gemini_errors";
import { generateGeminiJson, generateGeminiText } from "@/lib/ai/gemini_client";
import type { ClarifyAnswers, FormPlan } from "@/lib/forms/types";
import { normalizePlan, parsePlanJson } from "@/lib/forms/plan_utils";

function buildPrompt(
  initialPrompt: string,
  answers: ClarifyAnswers,
  locale: string,
): string {
  return JSON.stringify({
    prompt: initialPrompt.slice(0, 1500),
    audience: answers.audience,
    anonymous: answers.anonymous,
    attachments: answers.attachments,
    locale,
  });
}

const PLAN_SCHEMA = `{"title":string,"description":string,"questions":[{"id":string,"label":string,"type":"text"|"email"|"phone"|"number"|"date"|"long_text"|"single_choice"|"multi_choice"|"scale"|"file","required":boolean,"options"?:string[]}]}`;

const DESCRIPTION_RULES =
  "description: 1-2 short sentences in locale language, max 200 chars. State what this specific form is for using the user prompt topic. Natural tone — no generic filler, no thank-you boilerplate, no marketing speak.";

const SYSTEM = `Google Form plan. JSON only.
${PLAN_SCHEMA}
Max 15 questions. file only if attachments. skip name/email if anonymous. labels in locale language.
${DESCRIPTION_RULES}`;

const REVISE_SYSTEM = `Revise a Google Form plan. Respond with JSON only — the complete revised plan object, no markdown.
${PLAN_SCHEMA}
Apply the instruction to currentPlan. Keep unchanged questions when possible (preserve ids).
Return the full plan with title, description, and questions array. Max 15 questions. labels in locale language.
${DESCRIPTION_RULES}
If instruction asks for bilingual labels, use "French / English" format (e.g. "Nom / Name", "Adresse e-mail / Email address").`;

function parsePlanFromGemini(text: string) {
  let plan = parsePlanJson(text);

  if (!plan) {
    try {
      plan = normalizePlan(JSON.parse(text.trim()));
    } catch {
      plan = null;
    }
  }

  return plan;
}

function instructionAllowsIdentityFields(instruction: string): boolean {
  return /\b(nom|name|prénom|prenom|identité|identity|email|e-mail|téléphone|telephone|phone)\b/i.test(
    instruction,
  );
}

function applyPlanConstraints(
  plan: FormPlan,
  answers: ClarifyAnswers,
  options?: { allowIdentityFields?: boolean },
) {
  if (!answers.attachments) {
    plan.questions = plan.questions.filter((q) => q.type !== "file");
  } else {
    plan.questions = plan.questions.map((q) =>
      q.type === "file" ? { ...q, type: "long_text" as const } : q,
    );
  }

  if (answers.anonymous && !options?.allowIdentityFields) {
    plan.questions = plan.questions.filter(
      (q) =>
        !/^(nom|name|email|e-mail|prénom|prenom|first name|full name)/i.test(
          q.label.trim(),
        ),
    );
  }

  return plan;
}

function compactPlanForRevision(plan: FormPlan) {
  return {
    title: plan.title,
    description: plan.description,
    questions: plan.questions.map((q) => ({
      id: q.id,
      label: q.label,
      type: q.type,
      required: q.required,
      ...(q.options?.length ? { options: q.options } : {}),
    })),
  };
}

export async function generateFormPlan(
  initialPrompt: string,
  answers: ClarifyAnswers,
  locale: string,
) {
  const text = await generateGeminiJson({
    system: SYSTEM,
    user: buildPrompt(initialPrompt, answers, locale),
    maxOutputTokens: 1024,
  });

  const plan = parsePlanFromGemini(text);

  if (!plan) {
    throw new GeminiError("PLAN_PARSE_FAILED");
  }

  return applyPlanConstraints(plan, answers);
}

export async function reviseFormPlan(
  currentPlan: FormPlan,
  instruction: string,
  answers: ClarifyAnswers,
  locale: string,
) {
  const allowIdentity = instructionAllowsIdentityFields(instruction);
  const userPayload = JSON.stringify({
    currentPlan: compactPlanForRevision(currentPlan),
    instruction: instruction.slice(0, 1500),
    constraints: {
      audience: answers.audience,
      anonymous: answers.anonymous,
      attachments: answers.attachments,
      allowIdentityFields: allowIdentity,
    },
    locale,
  });

  let lastText = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await generateGeminiJson({
      system:
        attempt === 0
          ? REVISE_SYSTEM
          : `${REVISE_SYSTEM}\nOutput valid JSON only. No prose.`,
      user: userPayload,
      maxOutputTokens: 1536,
    });

    lastText = text;
    const plan = parsePlanFromGemini(text);

    if (plan && plan.questions.length > 0) {
      return applyPlanConstraints(plan, answers, {
        allowIdentityFields: allowIdentity,
      });
    }
  }

  console.error(
    "[plan-revision] parse failed after retries. Raw response:",
    lastText.slice(0, 500),
  );
  throw new GeminiError("PLAN_PARSE_FAILED");
}

export type PlanMessageIntent = "revise" | "chat";

const CLASSIFY_SYSTEM = `Classify a user message about a Google Form plan being edited.
JSON only: {"intent":"revise"|"chat"}
- revise: user wants to change the plan (add/remove/reorder questions, edit labels, languages, options, required fields, description, title)
- chat: user asks a question or wants information about the plan without modifying it`;

export async function classifyPlanMessageIntent(
  instruction: string,
  locale: string,
): Promise<PlanMessageIntent> {
  const language = locale === "fr" ? "French" : "English";
  const text = await generateGeminiJson({
    system: CLASSIFY_SYSTEM,
    user: JSON.stringify({
      message: instruction.slice(0, 1500),
      locale: language,
    }),
    maxOutputTokens: 32,
    fast: true,
  });

  try {
    const parsed = JSON.parse(text.trim()) as { intent?: string };
    if (parsed.intent === "revise" || parsed.intent === "chat") {
      return parsed.intent;
    }
  } catch {
    // fall through
  }

  console.warn("[plan-intent] parse failed, defaulting to chat:", text.slice(0, 100));
  return "chat";
}

export async function answerPlanQuestion(
  plan: FormPlan,
  question: string,
  locale: string,
  context?: { initialPrompt?: string | null },
): Promise<string> {
  const language = locale === "fr" ? "French" : "English";
  const text = await generateGeminiText({
    system: `You help the user understand a Google Form plan they are building. Answer in ${language}. Be direct: 1-2 short sentences only. Answer the specific question from the plan context. Do not modify the plan.`,
    user: JSON.stringify({
      plan: compactPlanForRevision(plan),
      initialPrompt: context?.initialPrompt?.slice(0, 500) ?? null,
      question: question.slice(0, 500),
    }),
    maxOutputTokens: 160,
    fast: true,
  });

  const reply = text.trim();
  if (!reply) {
    throw new GeminiError("GEMINI_EMPTY_RESPONSE");
  }

  return reply;
}

export async function regeneratePlanDescription(
  plan: FormPlan,
  initialPrompt: string,
  locale: string,
): Promise<string> {
  const language = locale === "fr" ? "French" : "English";
  const text = await generateGeminiText({
    system: `Write a short Google Form description in ${language}. One or two sentences, under 200 characters. Explain clearly what this form collects and why, based on the form topic and questions. Sound natural and specific to the subject — no generic filler, no "thank you for your time", no corporate or AI-sounding phrases. Return plain text only.`,
    user: JSON.stringify({
      formTitle: plan.title,
      questionLabels: plan.questions.map((q) => q.label),
      initialPrompt: initialPrompt.slice(0, 500),
      currentDescription: plan.description,
    }),
    maxOutputTokens: 128,
    fast: true,
  });

  const description = text.trim().replace(/^["']|["']$/g, "");
  if (!description) {
    throw new GeminiError("DESCRIPTION_REGENERATION_FAILED");
  }

  return description.slice(0, 500);
}

export function getPlanErrorCode(error: unknown): string {
  if (error instanceof GeminiError) return error.code;
  if (error instanceof Error) return error.message;
  return "PLAN_GENERATION_FAILED";
}
