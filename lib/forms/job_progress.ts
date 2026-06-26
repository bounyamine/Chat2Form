import { eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { formCreationSession } from "@/lib/db/schema";
import type { JobPhase, JobProgress, JobStepId } from "@/lib/forms/types";

export type { JobPhase, JobProgress, JobStepId };

export function createJobProgress(
  phase: JobPhase,
  step: JobStepId,
  extra?: Pick<JobProgress, "current" | "total">,
): JobProgress {
  return {
    phase,
    step,
    ...extra,
    updatedAt: new Date().toISOString(),
  };
}

export async function updateSessionJobProgress(
  sessionId: string,
  progress: JobProgress,
) {
  await db
    .update(formCreationSession)
    .set({
      jobProgress: progress,
      updatedAt: new Date(),
    })
    .where(eq(formCreationSession.id, sessionId));
}

export type ProgressPublisher = (
  progress: JobProgress,
) => void | Promise<void>;

export function createProgressReporter(
  sessionId: string,
  phase: JobPhase,
  publish?: ProgressPublisher,
) {
  return async (
    step: JobStepId,
    extra?: Pick<JobProgress, "current" | "total">,
  ) => {
    const progress = createJobProgress(phase, step, extra);
    await updateSessionJobProgress(sessionId, progress);
    await publish?.(progress);
  };
}
