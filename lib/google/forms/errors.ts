import { extractGoogleApiMessage } from "@/lib/google/forms/create_form";

function withDetail(code: string, detail: string | null | undefined): string {
  if (!detail?.trim()) return code;
  return `${code}:${detail.trim().slice(0, 500)}`;
}

export function normalizeGoogleFormError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const apiMessage = extractGoogleApiMessage(error);

  if (
    message.includes("GOOGLE_SCOPES_MISSING") ||
    message.includes("GOOGLE_NOT_CONNECTED") ||
    message.includes("insufficientPermissions") ||
    message.includes("Insufficient Permission")
  ) {
    return withDetail("GOOGLE_SCOPES_MISSING", apiMessage ?? message);
  }

  if (
    message.includes("accessNotConfigured") ||
    message.includes("Forms API has not been used") ||
    message.includes("forms.googleapis.com")
  ) {
    return withDetail("GOOGLE_FORMS_API_DISABLED", apiMessage ?? message);
  }

  if (message.startsWith("GOOGLE_FORM_ITEM_FAILED")) {
    return message.slice(0, 500);
  }

  if (message.startsWith("GOOGLE_FORM_CREATE_FAILED")) {
    return message.slice(0, 500);
  }

  if (
    message.includes("GOOGLE_TOKEN_TIMEOUT") ||
    message.includes("GOOGLE_TOKEN_EXPIRED")
  ) {
    return withDetail(
      message.includes("GOOGLE_TOKEN_TIMEOUT")
        ? "GOOGLE_TOKEN_TIMEOUT"
        : "GOOGLE_TOKEN_EXPIRED",
      apiMessage ?? message,
    );
  }

  if (apiMessage?.includes("403")) {
    return withDetail("GOOGLE_SCOPES_MISSING", apiMessage);
  }

  if (apiMessage?.includes("401")) {
    return withDetail("GOOGLE_TOKEN_EXPIRED", apiMessage);
  }

  return withDetail(
    "GOOGLE_FORM_CREATE_FAILED",
    apiMessage ?? (message !== "[object Object]" ? message : null),
  );
}

export function getGoogleFormErrorDetail(errorMessage: string | null): string | null {
  if (!errorMessage) return null;

  const knownCodes = [
    "GOOGLE_FORM_ITEM_FAILED",
    "GOOGLE_FORM_CREATE_FAILED",
    "GOOGLE_SCOPES_MISSING",
    "GOOGLE_FORMS_API_DISABLED",
    "GOOGLE_TOKEN_EXPIRED",
    "GOOGLE_TOKEN_TIMEOUT",
  ];

  for (const code of knownCodes) {
    if (errorMessage.startsWith(`${code}:`)) {
      return errorMessage.slice(code.length + 1) || null;
    }
  }

  return null;
}

export function getGoogleFormErrorCode(errorMessage: string | null): string {
  if (!errorMessage) return "GOOGLE_FORM_CREATE_FAILED";
  return errorMessage.split(":")[0] ?? errorMessage;
}
