import { eq } from "drizzle-orm";
import { NonRetriableError } from "inngest";

import { db } from "@/lib/db/client";
import { form, formCreationSession } from "@/lib/db/schema";
import {
  createProgressReporter,
  type ProgressPublisher,
} from "@/lib/forms/job_progress";
import type { FormPlan, JobProgress } from "@/lib/forms/types";
import {
  addPlanQuestionsToGoogleForm,
  createGoogleFormShell,
} from "@/lib/google/forms/create_form";
import {
  getGoogleFormErrorCode,
  normalizeGoogleFormError,
} from "@/lib/google/forms/errors";
import { getGoogleClients } from "@/lib/google/tokens";

async function getGeneratingSession(sessionId: string) {
  const [row] = await db
    .select()
    .from(formCreationSession)
    .where(eq(formCreationSession.id, sessionId))
    .limit(1);

  if (!row) {
    throw new NonRetriableError("SESSION_NOT_FOUND");
  }

  if (row.status !== "generating") {
    throw new NonRetriableError(`INVALID_STATUS:${row.status}`);
  }

  return row;
}

function isNonRetriableGoogleError(errorMessage: string): boolean {
  const code = getGoogleFormErrorCode(errorMessage);
  return (
    code === "GOOGLE_SCOPES_MISSING" ||
    code === "GOOGLE_FORMS_API_DISABLED" ||
    code === "GOOGLE_TOKEN_EXPIRED" ||
    code === "PLAN_MISSING" ||
    code.startsWith("GOOGLE_FORM")
  );
}

async function markFailed(sessionId: string, error: unknown): Promise<never> {
  const errorMessage = normalizeGoogleFormError(error);
  console.error("[form-creation] Google job phase failed:", errorMessage, error);

  await db
    .update(formCreationSession)
    .set({
      status: "failed",
      errorMessage,
      updatedAt: new Date(),
    })
    .where(eq(formCreationSession.id, sessionId));

  if (isNonRetriableGoogleError(errorMessage)) {
    throw new NonRetriableError(errorMessage);
  }

  throw error instanceof Error ? error : new Error(errorMessage);
}

export async function runGoogleJobLoadPhase(
  sessionId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "generating", publish);

  try {
    await report("load_session");
    const row = await getGeneratingSession(sessionId);

    if (row.googleFormId && row.formId) {
      await report("complete");
      await db
        .update(formCreationSession)
        .set({ status: "ready", updatedAt: new Date() })
        .where(eq(formCreationSession.id, sessionId));
      return { done: true as const };
    }

    const plan = (row.confirmedPlan ?? row.plan) as FormPlan | null;
    if (!plan || plan.questions.length === 0) {
      await db
        .update(formCreationSession)
        .set({
          status: "failed",
          errorMessage: "PLAN_MISSING",
          updatedAt: new Date(),
        })
        .where(eq(formCreationSession.id, sessionId));
      throw new NonRetriableError("PLAN_MISSING");
    }

    return { done: false as const, userId: row.userId };
  } catch (error) {
    if (error instanceof NonRetriableError) throw error;
    return markFailed(sessionId, error);
  }
}

export async function runGoogleFormConnectPhase(
  sessionId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "generating", publish);

  try {
    const row = await getGeneratingSession(sessionId);
    await report("connect_google");
    await getGoogleClients(row.userId);
    return { userId: row.userId };
  } catch (error) {
    if (error instanceof NonRetriableError) throw error;
    return markFailed(sessionId, error);
  }
}

export async function runGoogleFormShellPhase(
  sessionId: string,
  userId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "generating", publish);

  try {
    const row = await getGeneratingSession(sessionId);
    if (row.googleFormId) return { formId: row.googleFormId };

    const plan = (row.confirmedPlan ?? row.plan) as FormPlan | null;
    if (!plan) throw new NonRetriableError("PLAN_MISSING");

    await report("create_form_shell");
    const { forms } = await getGoogleClients(userId);
    const shell = await createGoogleFormShell(forms, plan);

    await db
      .update(formCreationSession)
      .set({
        googleFormId: shell.formId,
        googleEditUrl: shell.editUrl,
        googleResponderUrl: shell.responderUrl,
        googleEmbedUrl: shell.embedUrl,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));

    return { formId: shell.formId };
  } catch (error) {
    if (error instanceof NonRetriableError) throw error;
    return markFailed(sessionId, error);
  }
}

export async function runGoogleFormQuestionsPhase(
  sessionId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "generating", publish);

  try {
    const row = await getGeneratingSession(sessionId);
    const plan = (row.confirmedPlan ?? row.plan) as FormPlan | null;
    if (!plan || !row.googleFormId) {
      throw new NonRetriableError("PLAN_MISSING");
    }

    const jobProgress = row.jobProgress as JobProgress | null;
    const startIndex =
      jobProgress?.step === "add_questions" ? (jobProgress.current ?? 0) : 0;

    if (startIndex >= plan.questions.length) {
      return { fieldCount: plan.questions.length };
    }

    const { forms } = await getGoogleClients(row.userId);
    await addPlanQuestionsToGoogleForm(
      forms,
      row.googleFormId,
      plan,
      startIndex,
      async (current, total) => {
        await report("add_questions", { current, total });
      },
    );

    return { fieldCount: plan.questions.length };
  } catch (error) {
    if (error instanceof NonRetriableError) throw error;
    return markFailed(sessionId, error);
  }
}

export async function runGoogleFormFinalizePhase(
  sessionId: string,
  publish?: ProgressPublisher,
) {
  const report = createProgressReporter(sessionId, "generating", publish);

  try {
    const row = await getGeneratingSession(sessionId);
    const plan = (row.confirmedPlan ?? row.plan) as FormPlan | null;
    if (!plan || !row.googleFormId) {
      throw new NonRetriableError("PLAN_MISSING");
    }

    await report("save_record");
    const formRecordId = row.formId ?? crypto.randomUUID();

    if (!row.formId) {
      await db.insert(form).values({
        id: formRecordId,
        organizationId: row.organizationId,
        createdByUserId: row.userId,
        sessionId: row.id,
        title: plan.title,
        description: plan.description,
        status: "draft",
        googleFormId: row.googleFormId,
        googleEditUrl: row.googleEditUrl!,
        googleResponderUrl: row.googleResponderUrl!,
        googleEmbedUrl: row.googleEmbedUrl!,
        fieldCount: String(plan.questions.length),
      });
    }

    await db
      .update(formCreationSession)
      .set({
        status: "ready",
        formId: formRecordId,
        errorMessage: null,
        updatedAt: new Date(),
      })
      .where(eq(formCreationSession.id, sessionId));

    await report("complete");
    return { formId: formRecordId };
  } catch (error) {
    if (error instanceof NonRetriableError) throw error;
    return markFailed(sessionId, error);
  }
}
