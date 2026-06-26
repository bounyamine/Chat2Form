export const PENDING_PROMPT_KEY = "chat2form_pending_prompt";

export function savePendingPrompt(prompt: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(PENDING_PROMPT_KEY, prompt);
}

export function consumePendingPrompt(): string | null {
  if (typeof window === "undefined") return null;
  const value = sessionStorage.getItem(PENDING_PROMPT_KEY);
  if (value) sessionStorage.removeItem(PENDING_PROMPT_KEY);
  return value;
}

export function signInWithPromptCallback(): string {
  return `/sign-in?callbackUrl=${encodeURIComponent("/app")}`;
}
