"use client";

import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  savePendingPrompt,
  signInWithPromptCallback,
} from "@/lib/marketing/pending_prompt";
import { startFormFromPrompt } from "@/lib/marketing/start_form_from_prompt";
import { navigateToFormCreation } from "@/lib/forms/navigate_to_creation";
import { cn } from "@/lib/utils";

type HeroChatInputProps = {
  placeholder: string;
  ctaLabel: string;
  enterHint: string;
  promptChips: string[];
  promptTooShort: string;
  createFailed: string;
  isAuthenticated: boolean;
  id?: string;
  className?: string;
};

export function HeroChatInput({
  placeholder,
  ctaLabel,
  enterHint,
  promptChips,
  promptTooShort,
  createFailed,
  isAuthenticated,
  id = "hero-prompt",
  className,
}: HeroChatInputProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitPrompt(prompt: string) {
    setError(null);

    if (prompt.length < 10) {
      setError(promptTooShort);
      return;
    }

    if (!isAuthenticated) {
      savePendingPrompt(prompt);
      router.push(signInWithPromptCallback());
      return;
    }

    setIsSubmitting(true);
    let navigating = false;

    try {
      const result = await startFormFromPrompt(prompt);

      if (!result.ok) {
        setError(createFailed);
        return;
      }

      navigating = true;
      navigateToFormCreation(result.id);
    } catch {
      setError(createFailed);
    } finally {
      if (!navigating) {
        setIsSubmitting(false);
      }
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const prompt = String(formData.get("prompt") ?? "").trim();
    await submitPrompt(prompt);
  }

  function fillPrompt(value: string) {
    const input = document.getElementById(id) as HTMLTextAreaElement | null;
    if (input) {
      input.value = value;
      input.focus();
    }
  }

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm transition-colors focus-within:border-foreground/20"
      >
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <textarea
          id={id}
          rows={4}
          name="prompt"
          placeholder={placeholder}
          className="min-h-[6.5rem] w-full resize-none border-0 bg-transparent px-4 py-4 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border/80 px-4 py-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {enterHint}
          </span>
          <Button
            type="submit"
            size="lg"
            className="ml-auto h-10 rounded-lg px-5"
            disabled={isSubmitting}
          >
            {isSubmitting ? "…" : ctaLabel}
            <ArrowUpRight className="size-4" aria-hidden />
          </Button>
        </div>
      </form>

      {error ? (
        <p className="mt-2 text-center text-sm text-destructive">{error}</p>
      ) : null}

      {promptChips.length > 0 ? (
        <div className="mt-3 text-center">
          <div className="inline-flex max-w-full flex-row flex-wrap items-center justify-center gap-2">
            {promptChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => fillPrompt(chip)}
                className="shrink-0 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
