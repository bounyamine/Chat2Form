import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import {
  dispatchGoogleFormCreation,
  dispatchPlanGeneration,
} from "@/lib/inngest/dispatch";
import { getSessionForOrg } from "@/lib/forms/sessions";
import type { FormPlan } from "@/lib/forms/types";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  if (row.status !== "failed") {
    return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
  }

  const plan = (row.confirmedPlan ?? row.plan) as FormPlan | null;

  if (plan) {
    await db
      .update(formCreationSession)
      .set({
        status: "generating",
        errorMessage: null,
        jobProgress: null,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, id));

    await dispatchGoogleFormCreation(id);

    return NextResponse.json({ ok: true, status: "generating" });
  }

  if (!row.clarifyAnswers) {
    return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
  }

  await db
    .update(formCreationSession)
    .set({
      status: "planning",
      errorMessage: null,
      jobProgress: null,
      updatedAt: new Date(),
    })
    .where(eq(formCreationSession.id, id));

  await dispatchPlanGeneration(id);

  return NextResponse.json({ ok: true, status: "planning" });
}
