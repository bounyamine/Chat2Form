import { and, desc, eq, notInArray } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import type { SessionStatus } from "@/lib/forms/types";

const completedStatuses: SessionStatus[] = ["ready", "failed"];

export type DraftSession = {
  id: string;
  initialPrompt: string;
  status: SessionStatus;
  updatedAt: Date;
  createdAt: Date;
};

export async function listDraftSessions(
  organizationId: string,
  limit = 20,
): Promise<DraftSession[]> {
  const rows = await db
    .select({
      id: formCreationSession.id,
      initialPrompt: formCreationSession.initialPrompt,
      status: formCreationSession.status,
      updatedAt: formCreationSession.updatedAt,
      createdAt: formCreationSession.createdAt,
    })
    .from(formCreationSession)
    .where(
      and(
        eq(formCreationSession.organizationId, organizationId),
        notInArray(formCreationSession.status, completedStatuses),
      ),
    )
    .orderBy(desc(formCreationSession.updatedAt))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    initialPrompt: row.initialPrompt,
    status: row.status as SessionStatus,
    updatedAt: row.updatedAt,
    createdAt: row.createdAt,
  }));
}

export async function countDraftSessions(organizationId: string) {
  const rows = await listDraftSessions(organizationId, 100);
  return rows.length;
}
