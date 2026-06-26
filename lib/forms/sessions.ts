import { eq, and } from "drizzle-orm";
import { NonRetriableError } from "inngest";

import { generateFormPlan, getPlanErrorCode, reviseFormPlan } from "@/lib/ai/generate_plan";
import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import {
  createProgressReporter,
  type ProgressPublisher,
} from "@/lib/forms/job_progress";
import type { ClarifyAnswers, FormPlan, JobProgress, SessionStatus } from "@/lib/forms/types";
import {
  appendChatMessages,
  createChatMessage,
  hasChatMessage,
  normalizeChatMessages,
} from "@/lib/forms/chat_messages";
import { normalizePlan } from "@/lib/forms/plan_utils";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import type { Locale } from "@/lib/i18n/config";

export async function getSessionForOrg(sessionId: string, organizationId: string) {
  const [row] = await db
    .select()
    .from(formCreationSession)
    .where(
      and(
        eq(formCreationSession.id, sessionId),
        eq(formCreationSession.organizationId, organizationId),
      ),
    )
    .limit(1);

  return row ?? null;
}

export function mapSessionRow(row: typeof formCreationSession.$inferSelect) {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    initialPrompt: row.initialPrompt,
    title: row.title,
    locale: row.locale,
    status: row.status as SessionStatus,
    clarifyAnswers: row.clarifyAnswers as ClarifyAnswers | null,
    plan: row.plan as FormPlan | null,
    confirmedPlan: row.confirmedPlan as FormPlan | null,
    googleFormId: row.googleFormId,
    googleEditUrl: row.googleEditUrl,
    googleResponderUrl: row.googleResponderUrl,
    googleEmbedUrl: row.googleEmbedUrl,
    googleDriveFileId: row.googleDriveFileId,
    formId: row.formId,
    errorMessage: row.errorMessage,
    jobProgress: (row.jobProgress as JobProgress | null) ?? null,
    chatMessages: normalizeChatMessages(row.chatMessages),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function runPlanGenerationJob(
  sessionId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "planning", publish);

  await report("load_session");

  const [row] = await db
    .select()
    .from(formCreationSession)
    .where(eq(formCreationSession.id, sessionId))
    .limit(1);

  if (!row) {
    throw new NonRetriableError("SESSION_NOT_FOUND");
  }

  if (row.status !== "planning") {
    throw new NonRetriableError(`INVALID_STATUS:${row.status}`);
  }

  try {
    const answers = row.clarifyAnswers as ClarifyAnswers | null;
    if (!answers) {
      throw new Error("CLARIFY_ANSWERS_MISSING");
    }

    await report("prepare_prompt");

    await report("call_ai");
    const generatedPlan = await generateFormPlan(
      row.initialPrompt,
      answers,
      row.locale,
    );

    await report("parse_plan");

    const plan = row.title?.trim()
      ? { ...generatedPlan, title: row.title.trim() }
      : generatedPlan;

    await report("save_plan");
    await db
      .update(formCreationSession)
      .set({
        plan,
        title: plan.title,
        status: "plan_ready",
        errorMessage: null,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));

    const dictionary = getDictionary(row.locale as Locale);
    const existingChat = normalizeChatMessages(row.chatMessages);
    if (!hasChatMessage(existingChat, (message) => message.variant === "plan_ready")) {
      await appendChatMessages(sessionId, [
        createChatMessage({
          id: `plan-ready-${sessionId}`,
          role: "assistant",
          variant: "plan_ready",
          title: dictionary.dashboard.formCreation.toolbar.planReadyTitle,
          content: dictionary.dashboard.formCreation.toolbar.planReadyDescription,
        }),
      ]);
    }

    await report("complete");
  } catch (error) {
    const errorMessage = getPlanErrorCode(error);
    await db
      .update(formCreationSession)
      .set({
        status: "failed",
        errorMessage,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));
    throw new NonRetriableError(errorMessage);
  }
}

export async function runPlanRevisionJob(
  sessionId: string,
  revisionInstruction: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "planning", publish);

  await report("load_session");

  const [row] = await db
    .select()
    .from(formCreationSession)
    .where(eq(formCreationSession.id, sessionId))
    .limit(1);

  if (!row) {
    throw new NonRetriableError("SESSION_NOT_FOUND");
  }

  if (row.status !== "planning") {
    throw new NonRetriableError(`INVALID_STATUS:${row.status}`);
  }

  const currentPlan = row.plan as FormPlan | null;
  if (!currentPlan || currentPlan.questions.length === 0) {
    throw new NonRetriableError("PLAN_MISSING");
  }

  try {
    const answers = row.clarifyAnswers as ClarifyAnswers | null;
    if (!answers) {
      throw new Error("CLARIFY_ANSWERS_MISSING");
    }

    await report("prepare_prompt");

    await report("call_ai");
    const revisedPlan = await reviseFormPlan(
      currentPlan,
      revisionInstruction,
      answers,
      row.locale,
    );

    await report("parse_plan");

    const plan = row.title?.trim()
      ? { ...revisedPlan, title: row.title.trim() }
      : revisedPlan;

    await report("save_plan");
    await db
      .update(formCreationSession)
      .set({
        plan,
        title: plan.title,
        status: "plan_ready",
        errorMessage: null,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));

    const dictionary = getDictionary(row.locale as Locale);
    await appendChatMessages(sessionId, [
      createChatMessage({
        role: "assistant",
        content: dictionary.dashboard.formCreation.chat.revisionDone,
      }),
    ]);

    await report("complete");
  } catch (error) {
    const errorMessage = getPlanErrorCode(error);
    const dictionary = getDictionary(row.locale as Locale);
    const errors = dictionary.dashboard.formCreation.errors as Record<string, string>;
    const chatError =
      errors[errorMessage] ?? dictionary.dashboard.formCreation.chat.revisionFailed;

    await db
      .update(formCreationSession)
      .set({
        status: "plan_ready",
        errorMessage,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));

    await appendChatMessages(sessionId, [
      createChatMessage({
        role: "assistant",
        content: chatError,
      }),
    ]);
    throw new NonRetriableError(errorMessage);
  }
}

export function sanitizePlanInput(raw: unknown): FormPlan | null {
  return normalizePlan(raw);
}
