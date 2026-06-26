import { eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";

export type StoredChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  variant?: "bubble" | "plan_ready";
  title?: string;
  createdAt: string;
};

export function createChatMessage(
  message: Omit<StoredChatMessage, "createdAt" | "id"> & {
    id?: string;
    createdAt?: string;
  },
): StoredChatMessage {
  return {
    ...message,
    id: message.id ?? crypto.randomUUID(),
    createdAt: message.createdAt ?? new Date().toISOString(),
  };
}

export function normalizeChatMessages(raw: unknown): StoredChatMessage[] {
  if (!Array.isArray(raw)) return [];

  const messages: StoredChatMessage[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    if (row.role !== "user" && row.role !== "assistant") continue;
    if (typeof row.content !== "string" || typeof row.id !== "string") continue;

    messages.push({
      id: row.id,
      role: row.role,
      content: row.content,
      variant:
        row.variant === "plan_ready" || row.variant === "bubble"
          ? row.variant
          : undefined,
      title: typeof row.title === "string" ? row.title : undefined,
      createdAt:
        typeof row.createdAt === "string"
          ? row.createdAt
          : new Date().toISOString(),
    });
  }

  return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function mergeChatMessages(
  persisted: StoredChatMessage[],
  ephemeral: Array<{ id: string; variant?: string }>,
): StoredChatMessage[] {
  const ephemeralIds = new Set(
    ephemeral.filter((m) => m.variant === "thinking").map((m) => m.id),
  );
  return persisted.filter((message) => !ephemeralIds.has(message.id));
}

export async function appendChatMessages(
  sessionId: string,
  incoming: StoredChatMessage[],
) {
  if (incoming.length === 0) return;

  const [row] = await db
    .select({ chatMessages: formCreationSession.chatMessages })
    .from(formCreationSession)
    .where(eq(formCreationSession.id, sessionId))
    .limit(1);

  if (!row) return;

  const current = normalizeChatMessages(row.chatMessages);
  const knownIds = new Set(current.map((message) => message.id));
  const merged = [
    ...current,
    ...incoming.filter((message) => !knownIds.has(message.id)),
  ];

  await db
    .update(formCreationSession)
    .set({ chatMessages: merged, updatedAt: new Date() })
    .where(eq(formCreationSession.id, sessionId));
}

export function hasChatMessage(
  messages: StoredChatMessage[],
  predicate: (message: StoredChatMessage) => boolean,
) {
  return messages.some(predicate);
}
