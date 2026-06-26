import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import { dispatchPlanGeneration } from "@/lib/inngest/dispatch";
import { mergeClarifyAnswers } from "@/lib/forms/intent_keywords";
import { getSessionForOrg } from "@/lib/forms/sessions";
import type { ClarifyAnswers } from "@/lib/forms/types";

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

  if (row.status !== "clarifying") {
    return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
  }

  let body: Partial<Record<keyof ClarifyAnswers, string>>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const answers = mergeClarifyAnswers(
    row.initialPrompt,
    row.locale as "en" | "fr",
    {
      audience: body.audience as ClarifyAnswers["audience"] | undefined,
      anonymous:
        body.anonymous === "true"
          ? true
          : body.anonymous === "false"
            ? false
            : undefined,
      attachments:
        body.attachments === "true"
          ? true
          : body.attachments === "false"
            ? false
            : undefined,
    },
  );

  await db
    .update(formCreationSession)
    .set({
      clarifyAnswers: answers,
      status: "planning",
      errorMessage: null,
      jobProgress: null,
      updatedAt: new Date(),
    })
    .where(eq(formCreationSession.id, id));

  await dispatchPlanGeneration(id);

  return NextResponse.json({ ok: true, status: "planning" });
}
