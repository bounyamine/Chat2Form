import { after, NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import { getLocale } from "@/lib/i18n/get_locale";

export async function POST(request: Request) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { session, organization } = authResult;
  const locale = await getLocale();

  let body: { prompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  if (!prompt || prompt.length < 10) {
    return NextResponse.json({ error: "PROMPT_TOO_SHORT" }, { status: 400 });
  }

  const id = crypto.randomUUID();

  await db.insert(formCreationSession).values({
    id,
    organizationId: organization.id,
    userId: session.user.id,
    initialPrompt: prompt.slice(0, 4000),
    locale,
    status: "clarifying",
  });

  return NextResponse.json({ id });
}
