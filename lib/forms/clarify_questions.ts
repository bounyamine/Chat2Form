import type { Locale } from "@/lib/i18n/config";
import type { ClarifyAnswers } from "@/lib/forms/types";

export type ClarifyQuestionDef = {
  id: keyof ClarifyAnswers;
  label: Record<Locale, string>;
  description?: Record<Locale, string>;
  options: Array<{
    value: string;
    label: Record<Locale, string>;
  }>;
};

export const CLARIFY_QUESTIONS: ClarifyQuestionDef[] = [
  {
    id: "audience",
    label: {
      en: "Who will fill out this form?",
      fr: "Qui va remplir ce formulaire ?",
    },
    options: [
      {
        value: "public",
        label: { en: "General public", fr: "Grand public" },
      },
      {
        value: "internal",
        label: { en: "Internal team", fr: "Équipe interne" },
      },
      {
        value: "clients",
        label: { en: "Clients or partners", fr: "Clients ou partenaires" },
      },
    ],
  },
  {
    id: "anonymous",
    label: {
      en: "Should responses be anonymous?",
      fr: "Les réponses doivent-elles être anonymes ?",
    },
    options: [
      { value: "true", label: { en: "Yes, anonymous", fr: "Oui, anonymes" } },
      {
        value: "false",
        label: { en: "No, collect identity", fr: "Non, collecter l'identité" },
      },
    ],
  },
  {
    id: "attachments",
    label: {
      en: "Do you need file uploads (CV, photo, etc.)?",
      fr: "Faut-il des pièces jointes (CV, photo, etc.) ?",
    },
    options: [
      { value: "true", label: { en: "Yes", fr: "Oui" } },
      { value: "false", label: { en: "No", fr: "Non" } },
    ],
  },
];

export function parseClarifyAnswers(raw: Record<string, string>): ClarifyAnswers {
  return {
    audience: (raw.audience as ClarifyAnswers["audience"]) ?? "public",
    anonymous: raw.anonymous === "true",
    attachments: raw.attachments === "true",
  };
}
