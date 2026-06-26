const DEFAULT_MODEL = "gemini-2.0-flash-lite";

const FALLBACK_MODELS = [
  "gemini-2.0-flash-lite",
  "gemini-2.5-flash-lite"
] as const;

export function getGeminiModels(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  if (preferred) {
    return [preferred, ...FALLBACK_MODELS.filter((m) => m !== preferred)];
  }
  return [...FALLBACK_MODELS];
}

export function getDefaultGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export class GeminiError extends Error {
  code: string;
  retryAfterMs?: number;

  constructor(code: string, message?: string, retryAfterMs?: number) {
    super(message ?? code);
    this.name = "GeminiError";
    this.code = code;
    this.retryAfterMs = retryAfterMs;
  }
}

export function normalizeGeminiError(error: unknown): GeminiError {
  if (error instanceof GeminiError) return error;

  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("429") || message.includes("Too Many Requests")) {
    const retryMatch = message.match(/retry in ([\d.]+)s/i);
    const retryAfterMs = retryMatch
      ? Math.ceil(parseFloat(retryMatch[1]!) * 1000)
      : 20_000;

    return new GeminiError(
      "GEMINI_QUOTA_EXCEEDED",
      message,
      retryAfterMs,
    );
  }

  if (message.includes("API key not valid") || message.includes("API_KEY_INVALID")) {
    return new GeminiError("GEMINI_API_KEY_INVALID", message);
  }

  if (message.includes("GEMINI_API_KEY_MISSING")) {
    return new GeminiError("GEMINI_API_KEY_MISSING", message);
  }

  return new GeminiError("GEMINI_REQUEST_FAILED", message);
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export { DEFAULT_MODEL };
