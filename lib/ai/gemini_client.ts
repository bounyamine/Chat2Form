import { GoogleGenerativeAI } from "@google/generative-ai";

import {
  GeminiError,
  getGeminiModels,
  normalizeGeminiError,
  sleep,
} from "@/lib/ai/gemini_errors";

type GenerateJsonOptions = {
  system: string;
  user: string;
  maxOutputTokens?: number;
  /** Prefer the fastest model first, but still fall back on quota errors. */
  fast?: boolean;
};

function quotaRetryDelayMs(retryAfterMs: number | undefined, fast: boolean): number {
  const delay = retryAfterMs ?? 0;
  if (!fast) return delay > 0 ? delay : 20_000;
  return Math.min(delay, 2_000);
}

async function generateWithModels(
  options: {
    system: string;
    user: string;
    maxOutputTokens: number;
    temperature: number;
    fast?: boolean;
    json?: boolean;
  },
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY_MISSING");
  }

  const models = getGeminiModels();
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: GeminiError | null = null;

  for (let modelIndex = 0; modelIndex < models.length; modelIndex++) {
    const modelName = models[modelIndex]!;
    const isLastModel = modelIndex === models.length - 1;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            temperature: options.temperature,
            maxOutputTokens: options.maxOutputTokens,
            ...(options.json ? { responseMimeType: "application/json" } : {}),
          },
          systemInstruction: options.system,
        });

        const result = await model.generateContent(options.user);
        return result.response.text();
      } catch (error) {
        const normalized = normalizeGeminiError(error);
        lastError = normalized;

        if (normalized.code === "GEMINI_QUOTA_EXCEEDED") {
          if (!isLastModel) {
            break;
          }

          if (attempt === 0) {
            await sleep(quotaRetryDelayMs(normalized.retryAfterMs, Boolean(options.fast)));
            continue;
          }
        }

        break;
      }
    }
  }

  throw lastError ?? new GeminiError("GEMINI_REQUEST_FAILED");
}

export async function generateGeminiJson(options: GenerateJsonOptions): Promise<string> {
  return generateWithModels({
    system: options.system,
    user: options.user,
    maxOutputTokens: options.maxOutputTokens ?? 1024,
    temperature: 0.1,
    fast: options.fast,
    json: true,
  });
}

type GenerateTextOptions = {
  system: string;
  user: string;
  maxOutputTokens?: number;
  /** Prefer the fastest model first, but still fall back on quota errors. */
  fast?: boolean;
};

export async function generateGeminiText(
  options: GenerateTextOptions,
): Promise<string> {
  return generateWithModels({
    system: options.system,
    user: options.user,
    maxOutputTokens: options.maxOutputTokens ?? 512,
    temperature: options.fast ? 0.2 : 0.4,
    fast: options.fast,
  });
}
