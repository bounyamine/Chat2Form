import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import { dispatchGoogleFormCreation } from "@/lib/inngest/dispatch";
import {
  getSessionForOrg,
  sanitizePlanInput,
} from "@/lib/forms/sessions";
import { userHasFormsAccess } from "@/lib/google/tokens";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { session, organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  if (row.status === "generating") {
    return NextResponse.json({ ok: true, status: "generating" });
  }

  if (row.status === "ready") {
    return NextResponse.json({ ok: true, status: "ready" });
  }

  if (row.status !== "plan_ready" && row.status !== "failed") {
    return NextResponse.json(
      { error: "INVALID_STATUS", status: row.status },
      { status: 400 },
    );
  }

  const hasAccess = await userHasFormsAccess(session.user.id);
  if (!hasAccess) {
    return NextResponse.json({ error: "GOOGLE_SCOPES_MISSING" }, { status: 403 });
  }

  let body: { plan?: unknown };
  try {
    body = await request.json().catch(() => ({}));
  } catch {
    body = {};
  }

  const plan = sanitizePlanInput(body.plan ?? row.plan);
  if (!plan || plan.questions.length === 0) {
    return NextResponse.json({ error: "INVALID_PLAN" }, { status: 400 });
  }

  await db
    .update(formCreationSession)
    .set({
      confirmedPlan: plan,
      plan,
      status: "generating",
      errorMessage: null,
      jobProgress: null,
      updatedAt: new Date(),
    })
    .where(eq(formCreationSession.id, id));

  await dispatchGoogleFormCreation(id);

  return NextResponse.json({ ok: true, status: "generating" });
}
