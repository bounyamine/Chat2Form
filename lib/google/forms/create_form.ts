import type { forms_v1 } from "googleapis";

import type { FormPlan, FormPlanQuestion } from "@/lib/forms/types";

function choiceOptions(options: string[] | undefined): forms_v1.Schema$Option[] {
  const values = (options ?? []).filter(Boolean).slice(0, 20);
  if (values.length === 0) {
    return [{ value: "Option 1" }];
  }
  return values.map((value) => ({ value }));
}

/** Google Forms API cannot create file-upload questions programmatically. */
export function normalizeQuestionForGoogle(
  question: FormPlanQuestion,
): FormPlanQuestion {
  if (question.type !== "file") return question;

  return {
    ...question,
    type: "long_text",
    label: `${question.label} (lien ou description — upload non disponible via API)`,
  };
}

function buildQuestionItem(question: FormPlanQuestion): forms_v1.Schema$Item {
  const normalized = normalizeQuestionForGoogle(question);

  const item: forms_v1.Schema$Item = {
    title: normalized.label.slice(0, 500),
    questionItem: {
      question: {
        required: normalized.required,
      },
    },
  };

  const q = item.questionItem!.question!;

  switch (normalized.type) {
    case "long_text":
      q.textQuestion = { paragraph: true };
      break;
    case "email":
    case "phone":
    case "number":
    case "text":
      q.textQuestion = { paragraph: false };
      break;
    case "date":
      q.dateQuestion = {
        includeTime: false,
        includeYear: true,
      };
      break;
    case "single_choice":
      q.choiceQuestion = {
        type: "RADIO",
        options: choiceOptions(normalized.options),
        shuffle: false,
      };
      break;
    case "multi_choice":
      q.choiceQuestion = {
        type: "CHECKBOX",
        options: choiceOptions(normalized.options),
        shuffle: false,
      };
      break;
    case "scale":
      q.scaleQuestion = {
        low: 1,
        high: 5,
        lowLabel: "1",
        highLabel: "5",
      };
      break;
    default:
      q.textQuestion = { paragraph: false };
  }

  return item;
}

export function buildGoogleFormUrls(formId: string) {
  const base = `https://docs.google.com/forms/d/${formId}`;
  return {
    editUrl: `${base}/edit`,
    responderUrl: `${base}/viewform`,
    embedUrl: `${base}/viewform?embedded=true`,
  };
}

async function addQuestionsSequentially(
  formsClient: forms_v1.Forms,
  formId: string,
  questions: FormPlanQuestion[],
  startIndex = 0,
  onProgress?: (current: number, total: number) => void | Promise<void>,
) {
  const total = questions.length;

  for (let index = startIndex; index < total; index++) {
    const question = questions[index]!;

    try {
      await formsClient.forms.batchUpdate({
        formId,
        requestBody: {
          requests: [
            {
              createItem: {
                item: buildQuestionItem(question),
                location: { index },
              },
            },
          ],
        },
      });
    } catch (error) {
      const detail = extractGoogleApiMessage(error);
      throw new Error(
        `GOOGLE_FORM_ITEM_FAILED:${index + 1}:${detail ?? question.label}`,
      );
    }

    await onProgress?.(index + 1, total);
  }
}

export function extractGoogleApiMessage(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;

  const err = error as {
    message?: string;
    response?: { data?: { error?: { message?: string; status?: string } } };
  };

  return (
    err.response?.data?.error?.message ??
    err.message ??
    null
  );
}

export async function createGoogleFormShell(
  formsClient: forms_v1.Forms,
  plan: FormPlan,
) {
  const title = plan.title.trim().slice(0, 200) || "Untitled form";

  let createResponse;
  try {
    createResponse = await formsClient.forms.create({
      requestBody: {
        info: {
          title,
          documentTitle: title,
        },
      },
    });
  } catch (error) {
    const detail = extractGoogleApiMessage(error);
    console.error("[google-forms] create failed:", detail, error);
    throw new Error(`GOOGLE_FORM_CREATE_FAILED:${detail ?? "unknown"}`);
  }

  const formId = createResponse.data.formId;
  if (!formId) {
    throw new Error("GOOGLE_FORM_CREATE_FAILED:missing_form_id");
  }

  if (plan.description?.trim()) {
    try {
      await formsClient.forms.batchUpdate({
        formId,
        requestBody: {
          requests: [
            {
              updateFormInfo: {
                info: {
                  description: plan.description.trim().slice(0, 2000),
                },
                updateMask: "description",
              },
            },
          ],
        },
      });
    } catch (error) {
      console.error("[google-forms] description update failed:", error);
    }
  }

  return {
    formId,
    ...buildGoogleFormUrls(formId),
  };
}

export async function addPlanQuestionsToGoogleForm(
  formsClient: forms_v1.Forms,
  formId: string,
  plan: FormPlan,
  startIndex = 0,
  onProgress?: (current: number, total: number) => void | Promise<void>,
) {
  await addQuestionsSequentially(
    formsClient,
    formId,
    plan.questions,
    startIndex,
    onProgress,
  );

  return { fieldCount: plan.questions.length };
}

export async function createGoogleFormFromPlan(
  formsClient: forms_v1.Forms,
  plan: FormPlan,
  onProgress?: (current: number, total: number) => void | Promise<void>,
) {
  const shell = await createGoogleFormShell(formsClient, plan);
  await addPlanQuestionsToGoogleForm(
    formsClient,
    shell.formId,
    plan,
    0,
    onProgress,
  );

  return {
    formId: shell.formId,
    editUrl: shell.editUrl,
    responderUrl: shell.responderUrl,
    embedUrl: shell.embedUrl,
    fieldCount: plan.questions.length,
  };
}
