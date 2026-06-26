import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import {
  getPlanErrorCode,
  regeneratePlanDescription,
} from "@/lib/ai/generate_plan";
import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { form, formCreationSession } from "@/lib/db/schema";
import { getSessionForOrg } from "@/lib/forms/sessions";
import type { FormPlan, SessionStatus } from "@/lib/forms/types";

type RouteContext = { params: Promise<{ id: string }> };

const EDITABLE_STATUSES: SessionStatus[] = ["plan_ready", "ready", "failed"];

export async function POST(_request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const status = row.status as SessionStatus;
  if (!EDITABLE_STATUSES.includes(status)) {
    return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
  }

  const plan = row.plan as FormPlan | null;
  if (!plan || plan.questions.length === 0) {
    return NextResponse.json({ error: "PLAN_MISSING" }, { status: 400 });
  }

  try {
    const description = await regeneratePlanDescription(
      plan,
      row.initialPrompt,
      row.locale,
    );

    const updatedPlan: FormPlan = { ...plan, description };

    await db
      .update(formCreationSession)
      .set({ plan: updatedPlan, updatedAt: new Date() })
      .where(eq(formCreationSession.id, id));

    if (row.formId) {
      await db
        .update(form)
        .set({ description, updatedAt: new Date() })
        .where(
          and(eq(form.id, row.formId), eq(form.organizationId, organization.id)),
        );
    }

    return NextResponse.json({ ok: true, description, plan: updatedPlan });
  } catch (error) {
    console.error("[plan-description] regeneration failed:", error);
    return NextResponse.json(
      { error: getPlanErrorCode(error) },
      { status: 500 },
    );
  }
}
