"use client";

import { MessageSquareQuote } from "lucide-react";

import { CLARIFY_QUESTIONS } from "@/lib/forms/clarify_questions";
import type { ClarifyAnswers } from "@/lib/forms/types";
import type { Locale } from "@/lib/i18n/config";

type ClarifyAnswersSummaryProps = {
  answers: ClarifyAnswers;
  locale: Locale;
  title: string;
};

function formatAnswer(
  questionId: keyof ClarifyAnswers,
  answers: ClarifyAnswers,
  locale: Locale,
) {
  const question = CLARIFY_QUESTIONS.find((item) => item.id === questionId);
  if (!question) return "—";

  const raw =
    questionId === "audience"
      ? answers.audience
      : questionId === "anonymous"
        ? String(answers.anonymous)
        : String(answers.attachments);

  return (
    question.options.find((option) => option.value === raw)?.label[locale] ?? raw
  );
}

export function ClarifyAnswersSummary({
  answers,
  locale,
  title,
}: ClarifyAnswersSummaryProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium">
        <MessageSquareQuote className="size-4 text-brand" />
        {title}
      </div>
      <dl className="space-y-3">
        {CLARIFY_QUESTIONS.map((question) => (
          <div key={question.id} className="rounded-lg bg-muted/30 px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">{question.label[locale]}</dt>
            <dd className="mt-0.5 text-sm font-medium">
              {formatAnswer(question.id, answers, locale)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
