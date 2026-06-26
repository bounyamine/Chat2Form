"use client";

import { ArrowUpRight } from "lucide-react";
import {
  savePendingPrompt,
  signInWithPromptCallback,
} from "@/lib/marketing/pending_prompt";
import { startFormFromPrompt } from "@/lib/marketing/start_form_from_prompt";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ExamplePromptButtonProps = {
  prompt: string;
  useLabel: string;
  isAuthenticated: boolean;
  targetInputId?: string;
};

export function ExamplePromptButton({
  prompt,
  useLabel,
  isAuthenticated,
  targetInputId = "hero-prompt",
}: ExamplePromptButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    const input = document.getElementById(targetInputId) as HTMLTextAreaElement | null;
    if (input) {
      input.value = prompt;
      input.focus();
    }

    const finalInput = document.getElementById("final-cta-prompt") as HTMLTextAreaElement | null;
    if (finalInput && targetInputId !== "final-cta-prompt") {
      finalInput.value = prompt;
    }

    if (!isAuthenticated) {
      savePendingPrompt(prompt);
      router.push(signInWithPromptCallback());
      return;
    }

    setIsLoading(true);
    const result = await startFormFromPrompt(prompt);
    setIsLoading(false);

    if (result.ok) {
      router.push(`/app/create/${result.id}`);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={isLoading}
      className="group flex w-full items-start justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3.5 text-left text-sm leading-relaxed text-muted-foreground transition-colors hover:border-foreground/15 hover:bg-muted/30 hover:text-foreground sm:text-base"
    >
      <span>{prompt}</span>
      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand opacity-0 transition-opacity group-hover:opacity-100">
        {isLoading ? "…" : useLabel}
        <ArrowUpRight className="size-3" aria-hidden />
      </span>
    </button>
  );
}
