"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CLARIFY_QUESTIONS } from "@/lib/forms/clarify_questions";
import { inferClarifyDefaults } from "@/lib/forms/intent_keywords";
import type { ClarifyAnswers } from "@/lib/forms/types";
import type { Locale } from "@/lib/i18n/config";

type ClarifyWizardProps = {
  locale: Locale;
  initialPrompt: string;
  labels: {
    title: string;
    description: string;
    submit: string;
    inferredNote: string;
  };
  onSubmit: (answers: Record<string, string>) => Promise<void>;
  isSubmitting: boolean;
};

export function ClarifyWizard({
  locale,
  initialPrompt,
  labels,
  onSubmit,
  isSubmitting,
}: ClarifyWizardProps) {
  const inferred = inferClarifyDefaults(initialPrompt, locale);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (inferred.audience) initial.audience = inferred.audience;
    if (inferred.anonymous !== undefined) {
      initial.anonymous = String(inferred.anonymous);
    }
    if (inferred.attachments !== undefined) {
      initial.attachments = String(inferred.attachments);
    }
    return initial;
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const payload: Record<string, string> = { ...values };
    for (const question of CLARIFY_QUESTIONS) {
      if (!payload[question.id]) {
        const inferredValue = inferred[question.id as keyof ClarifyAnswers];
        if (inferredValue !== undefined) {
          payload[question.id] =
            typeof inferredValue === "boolean"
              ? String(inferredValue)
              : String(inferredValue);
        }
      }
    }

    await onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-sm font-medium">{labels.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{labels.description}</p>
      </div>

      {Object.keys(inferred).length > 0 && (
        <p className="text-xs text-muted-foreground">{labels.inferredNote}</p>
      )}

      {CLARIFY_QUESTIONS.map((question) => {
        const inferredValue = inferred[question.id as keyof ClarifyAnswers];
        if (inferredValue !== undefined) {
          return null;
        }

        return (
          <div key={question.id} className="space-y-3">
            <Label className="text-sm">{question.label[locale]}</Label>
            <RadioGroup
              value={values[question.id] ?? ""}
              onValueChange={(value) =>
                setValues((current) => ({ ...current, [question.id]: value }))
              }
              className="gap-2"
            >
              {question.options.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`${question.id}-${option.value}`}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-muted/40 has-[:checked]:border-foreground/25 has-[:checked]:bg-muted/30"
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`${question.id}-${option.value}`}
                  />
                  {option.label[locale]}
                </label>
              ))}
            </RadioGroup>
          </div>
        );
      })}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "…" : labels.submit}
      </Button>
    </form>
  );
}
