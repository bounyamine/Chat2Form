import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import {
  appendChatMessages,
  createChatMessage,
  normalizeChatMessages,
} from "@/lib/forms/chat_messages";
import { getSessionForOrg } from "@/lib/forms/sessions";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  let body: { messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const incoming = normalizeChatMessages(body.messages);
  if (incoming.length === 0) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  await appendChatMessages(id, incoming);

  const updated = normalizeChatMessages(
    (
      await getSessionForOrg(id, organization.id)
    )?.chatMessages,
  );

  return NextResponse.json({ ok: true, messages: updated });
}

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({
    messages: normalizeChatMessages(row.chatMessages),
  });
}
