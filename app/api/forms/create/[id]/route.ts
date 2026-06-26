import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { form, formCreationSession } from "@/lib/db/schema";
import {
  getSessionForOrg,
  mapSessionRow,
  sanitizePlanInput,
} from "@/lib/forms/sessions";
import type { FormPlan, SessionStatus } from "@/lib/forms/types";

type RouteContext = { params: Promise<{ id: string }> };

const TITLE_EDITABLE_STATUSES: SessionStatus[] = [
  "clarifying",
  "plan_ready",
  "ready",
  "failed",
];

const PLAN_EDITABLE_STATUSES: SessionStatus[] = [
  "plan_ready",
  "ready",
  "failed",
];

function normalizeTitle(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const title = raw.trim();
  if (!title || title.length > 200) return null;
  return title;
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

  return NextResponse.json(mapSessionRow(row));
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  let body: { plan?: unknown; title?: unknown; clearError?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  if (body.clearError === true) {
    await db
      .update(formCreationSession)
      .set({ errorMessage: null, updatedAt: new Date() })
      .where(eq(formCreationSession.id, id));

    return NextResponse.json({ ok: true });
  }

  const status = row.status as SessionStatus;
  const title = normalizeTitle(body.title);
  const plan = body.plan !== undefined ? sanitizePlanInput(body.plan) : null;

  if (body.title !== undefined) {
    if (!title) {
      return NextResponse.json({ error: "INVALID_TITLE" }, { status: 400 });
    }

    if (!TITLE_EDITABLE_STATUSES.includes(status)) {
      return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
    }

    const sessionUpdates: {
      title: string;
      updatedAt: Date;
      plan?: FormPlan;
    } = {
      title,
      updatedAt: new Date(),
    };

    if (row.plan) {
      sessionUpdates.plan = {
        ...(row.plan as FormPlan),
        title,
      };
    }

    await db
      .update(formCreationSession)
      .set(sessionUpdates)
      .where(eq(formCreationSession.id, id));

    if (row.formId) {
      await db
        .update(form)
        .set({ title, updatedAt: new Date() })
        .where(
          and(eq(form.id, row.formId), eq(form.organizationId, organization.id)),
        );
    }

    return NextResponse.json({
      ok: true,
      title,
      plan: sessionUpdates.plan ?? null,
    });
  }

  if (body.plan !== undefined) {
    if (!PLAN_EDITABLE_STATUSES.includes(status)) {
      return NextResponse.json({ error: "INVALID_STATUS" }, { status: 400 });
    }

    if (!plan) {
      return NextResponse.json({ error: "INVALID_PLAN" }, { status: 400 });
    }

    await db
      .update(formCreationSession)
      .set({ plan, title: plan.title, updatedAt: new Date() })
      .where(eq(formCreationSession.id, id));

    if (row.formId) {
      await db
        .update(form)
        .set({
          title: plan.title,
          description: plan.description,
          updatedAt: new Date(),
        })
        .where(
          and(eq(form.id, row.formId), eq(form.organizationId, organization.id)),
        );
    }

    return NextResponse.json({ ok: true, plan });
  }

  return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
}
