"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navigateToFormCreation } from "@/lib/forms/navigate_to_creation";
import { startFormFromPrompt } from "@/lib/marketing/start_form_from_prompt";

type FormAiCreatorProps = {
  title: string;
  description: string;
  placeholder: string;
  ctaLabel: string;
  enterHint: string;
  promptChips: string[];
};

export function FormAiCreator({
  title,
  description,
  placeholder,
  ctaLabel,
  enterHint,
  promptChips,
}: FormAiCreatorProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function fillPrompt(value: string) {
    const input = document.getElementById("form-ai-prompt") as HTMLTextAreaElement | null;
    if (input) {
      input.value = value;
      input.focus();
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const prompt = String(formData.get("prompt") ?? "").trim();

    if (prompt.length < 10) {
      setError("Prompt too short");
      return;
    }

    setIsSubmitting(true);
    let navigating = false;

    try {
      const result = await startFormFromPrompt(prompt);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      navigating = true;
      navigateToFormCreation(result.id);
    } catch {
      setError("CREATE_FAILED");
    } finally {
      if (!navigating) {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <section className="w-full">
      <div className="mb-4">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-colors focus-within:border-foreground/30"
      >
        <label htmlFor="form-ai-prompt" className="sr-only">
          {placeholder}
        </label>
        <textarea
          id="form-ai-prompt"
          rows={4}
          name="prompt"
          placeholder={placeholder}
          className="min-h-[8rem] w-full resize-none border-0 bg-transparent px-5 pt-5 pb-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">{enterHint}</span>
          <Button type="submit" size="sm" className="h-9 rounded-xl px-4 text-sm" disabled={isSubmitting}>
            {isSubmitting ? "…" : ctaLabel}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </form>

      {error && (
        <p className="mt-2 text-xs text-destructive">{error}</p>
      )}

      {promptChips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {promptChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => fillPrompt(chip)}
              className="shrink-0 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
