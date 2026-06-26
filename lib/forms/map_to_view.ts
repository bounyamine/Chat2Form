import type { DbForm } from "@/lib/forms/queries";
import type { FormStatus, FormView } from "@/lib/forms/form_view";

export function dbFormToFormView(
  row: DbForm,
  responses = 0,
): FormView {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    status: row.status as FormStatus,
    responses,
    fields: row.fieldCount,
    updatedAt: row.updatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    googleFormId: row.googleFormId,
    googleEditUrl: row.googleEditUrl,
  };
}

export function enrichFormsWithResponseCounts(
  forms: DbForm[],
  responseCounts: Map<string, number>,
): FormView[] {
  return forms.map((form) =>
    dbFormToFormView(form, responseCounts.get(form.googleFormId) ?? 0),
  );
}
