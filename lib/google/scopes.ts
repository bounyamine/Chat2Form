export const GOOGLE_FORMS_SCOPE =
  "https://www.googleapis.com/auth/forms.body";

export const GOOGLE_FORMS_RESPONSES_SCOPE =
  "https://www.googleapis.com/auth/forms.responses.readonly";

export const GOOGLE_DRIVE_FILE_SCOPE =
  "https://www.googleapis.com/auth/drive.file";

export const GOOGLE_FORMS_SCOPES = [
  GOOGLE_FORMS_SCOPE,
  GOOGLE_FORMS_RESPONSES_SCOPE,
  GOOGLE_DRIVE_FILE_SCOPE,
] as const;

export function hasFormsScopes(scopeString: string | null | undefined): boolean {
  if (!scopeString) return false;
  const scopes = scopeString.split(/[\s,]+/).filter(Boolean);
  return GOOGLE_FORMS_SCOPES.every((required) => scopes.includes(required));
}
