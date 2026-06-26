import type { Locale } from "@/lib/i18n/config";
import type { ClarifyAnswers } from "@/lib/forms/types";

const KEYWORDS: Record<
  keyof ClarifyAnswers,
  Record<Locale, string[]>
> = {
  audience: {
    en: ["public", "everyone", "open", "registration", "signup", "sign-up"],
    fr: ["public", "ouvert", "inscription", "grand public", "tout le monde"],
  },
  anonymous: {
    en: ["anonymous", "anonymously", "no name", "without name"],
    fr: ["anonyme", "anonymement", "sans nom"],
  },
  attachments: {
    en: ["upload", "file", "cv", "resume", "photo", "attachment", "document"],
    fr: ["upload", "fichier", "cv", "photo", "pièce jointe", "document"],
  },
};

function containsKeyword(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

export function inferClarifyDefaults(
  prompt: string,
  locale: Locale,
): Partial<ClarifyAnswers> {
  const defaults: Partial<ClarifyAnswers> = {};

  if (containsKeyword(prompt, KEYWORDS.audience[locale])) {
    defaults.audience = "public";
  }

  if (containsKeyword(prompt, KEYWORDS.anonymous[locale])) {
    defaults.anonymous = true;
  }

  if (containsKeyword(prompt, KEYWORDS.attachments[locale])) {
    defaults.attachments = true;
  }

  return defaults;
}

export function mergeClarifyAnswers(
  prompt: string,
  locale: Locale,
  raw: Partial<ClarifyAnswers>,
): ClarifyAnswers {
  const inferred = inferClarifyDefaults(prompt, locale);

  return {
    audience: raw.audience ?? inferred.audience ?? "public",
    anonymous: raw.anonymous ?? inferred.anonymous ?? false,
    attachments: raw.attachments ?? inferred.attachments ?? false,
  };
}
