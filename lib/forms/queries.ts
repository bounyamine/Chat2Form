import { desc, eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { form } from "@/lib/db/schema";

export type DbForm = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  googleFormId: string;
  googleEditUrl: string;
  googleResponderUrl: string;
  googleEmbedUrl: string;
  fieldCount: number;
  updatedAt: Date;
  createdAt: Date;
};

function mapFormRow(row: typeof form.$inferSelect): DbForm {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    googleFormId: row.googleFormId,
    googleEditUrl: row.googleEditUrl,
    googleResponderUrl: row.googleResponderUrl,
    googleEmbedUrl: row.googleEmbedUrl,
    fieldCount: Number(row.fieldCount) || 0,
    updatedAt: row.updatedAt,
    createdAt: row.createdAt,
  };
}

export async function listFormsForOrganization(organizationId: string) {
  const rows = await db
    .select()
    .from(form)
    .where(eq(form.organizationId, organizationId))
    .orderBy(desc(form.updatedAt));

  return rows.map(mapFormRow);
}

export async function getFormById(organizationId: string, formId: string) {
  const [row] = await db
    .select()
    .from(form)
    .where(eq(form.id, formId))
    .limit(1);

  if (!row || row.organizationId !== organizationId) {
    return null;
  }

  return mapFormRow(row);
}

export async function listRecentForms(organizationId: string, limit = 5) {
  const rows = await db
    .select()
    .from(form)
    .where(eq(form.organizationId, organizationId))
    .orderBy(desc(form.updatedAt))
    .limit(limit);

  return rows.map(mapFormRow);
}
