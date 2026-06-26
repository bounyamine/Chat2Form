import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import {
  answerPlanQuestion,
  classifyPlanMessageIntent,
  getPlanErrorCode,
} from "@/lib/ai/generate_plan";
import { requireOrganizationApi } from "@/lib/auth/require_api";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import {
  appendChatMessages,
  createChatMessage,
} from "@/lib/forms/chat_messages";
import { getSessionForOrg, runPlanRevisionJob } from "@/lib/forms/sessions";
import type { FormPlan, SessionStatus } from "@/lib/forms/types";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import type { Locale } from "@/lib/i18n/config";

type RouteContext = { params: Promise<{ id: string }> };

const REVISABLE_STATUSES: SessionStatus[] = ["plan_ready", "failed"];

type ReviseBody = {
  instruction?: string;
  executeRevision?: boolean;
};

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { organization } = authResult;
  const { id } = await context.params;

  const row = await getSessionForOrg(id, organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const status = row.status as SessionStatus;
  if (!REVISABLE_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: "INVALID_STATUS", status: row.status },
      { status: 400 },
    );
  }

  const plan = row.plan as FormPlan | null;
  if (!plan || plan.questions.length === 0) {
    return NextResponse.json({ error: "PLAN_MISSING" }, { status: 400 });
  }

  let body: ReviseBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const instruction = body.instruction?.trim();
  if (!instruction || instruction.length < 3) {
    return NextResponse.json({ error: "INVALID_INSTRUCTION" }, { status: 400 });
  }

  if (body.executeRevision === true) {
    await db
      .update(formCreationSession)
      .set({
        status: "planning",
        errorMessage: null,
        jobProgress: null,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, id));

    try {
      await runPlanRevisionJob(id, instruction);

      const updatedRow = await getSessionForOrg(id, organization.id);
      const updatedPlan = (updatedRow?.plan as FormPlan | null) ?? null;

      return NextResponse.json({
        ok: true,
        action: "revise" as const,
        status: "plan_ready" as const,
        plan: updatedPlan,
      });
    } catch (error) {
      console.error("[plan-revision] execution failed:", error);
      return NextResponse.json(
        { error: getPlanErrorCode(error) },
        { status: 500 },
      );
    }
  }

  let intent: "revise" | "chat";
  try {
    intent = await classifyPlanMessageIntent(instruction, row.locale);
  } catch (error) {
    console.error("[plan-intent] classification failed:", error);
    return NextResponse.json(
      { error: getPlanErrorCode(error) },
      { status: 500 },
    );
  }

  if (intent === "chat") {
    const dictionary = getDictionary(row.locale as Locale);
    let reply: string;

    try {
      reply = await answerPlanQuestion(plan, instruction, row.locale, {
        initialPrompt: row.initialPrompt,
      });
    } catch (error) {
      console.error("[plan-chat] answer failed:", error);
      reply = dictionary.dashboard.formCreation.chat.notRevisionReply;
    }

    await appendChatMessages(id, [
      createChatMessage({
        role: "assistant",
        content: reply,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      action: "chat" as const,
      reply,
    });
  }

  return NextResponse.json({
    ok: true,
    action: "revise" as const,
    status: "classified" as const,
  });
}
