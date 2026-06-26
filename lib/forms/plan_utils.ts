import type {
  FormPlan,
  FormPlanQuestion,
  FormQuestionType,
} from "@/lib/forms/types";

const VALID_TYPES: FormQuestionType[] = [
  "text",
  "email",
  "phone",
  "number",
  "date",
  "long_text",
  "single_choice",
  "multi_choice",
  "scale",
  "file",
];

export function createEmptyQuestion(): FormPlanQuestion {
  return {
    id: crypto.randomUUID(),
    label: "",
    type: "text",
    required: false,
  };
}

export function normalizePlan(raw: unknown): FormPlan | null {
  if (!raw || typeof raw !== "object") return null;

  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  const description =
    typeof obj.description === "string" ? obj.description.trim() : "";

  if (!title) return null;

  const questionsRaw = Array.isArray(obj.questions) ? obj.questions : [];
  const questions: FormPlanQuestion[] = [];

  for (const item of questionsRaw) {
    if (!item || typeof item !== "object") continue;
    const q = item as Record<string, unknown>;
    const label = typeof q.label === "string" ? q.label.trim() : "";
    if (!label) continue;

    const type = VALID_TYPES.includes(q.type as FormQuestionType)
      ? (q.type as FormQuestionType)
      : "text";

    const question: FormPlanQuestion = {
      id: typeof q.id === "string" ? q.id : crypto.randomUUID(),
      label,
      type,
      required: Boolean(q.required),
    };

    if (
      (type === "single_choice" || type === "multi_choice") &&
      Array.isArray(q.options)
    ) {
      question.options = q.options
        .filter((o): o is string => typeof o === "string" && o.trim().length > 0)
        .slice(0, 20);
    }

    if (typeof q.googleItemId === "string") {
      question.googleItemId = q.googleItemId;
    }

    questions.push(question);
  }

  return { title, description, questions: questions.slice(0, 20) };
}

export function parsePlanJson(text: string): FormPlan | null {
  let trimmed = text.trim();

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    trimmed = fenceMatch[1].trim();
  }

  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;

  try {
    return normalizePlan(JSON.parse(jsonMatch[0]));
  } catch {
    return null;
  }
}
