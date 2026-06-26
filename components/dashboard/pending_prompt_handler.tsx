"use client";

import { useEffect, useRef } from "react";
import { consumePendingPrompt } from "@/lib/marketing/pending_prompt";
import { startFormFromPrompt } from "@/lib/marketing/start_form_from_prompt";
import { navigateToFormCreation } from "@/lib/forms/navigate_to_creation";

export function PendingPromptHandler() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const prompt = consumePendingPrompt();
    if (!prompt || prompt.length < 10) return;

    void (async () => {
      const result = await startFormFromPrompt(prompt);
      if (result.ok) {
        navigateToFormCreation(result.id);
      }
    })();
  }, []);

  return null;
}
