import {
  FORM_GOOGLE_REQUESTED,
  FORM_PLAN_REQUESTED,
  inngest,
  type FormJobEventData,
} from "@/lib/inngest/client";

function jobEventData(
  sessionId: string,
  options?: { revisionInstruction?: string },
): FormJobEventData {
  return {
    sessionId,
    attemptId: crypto.randomUUID(),
    revisionInstruction: options?.revisionInstruction,
  };
}

export async function dispatchPlanGeneration(
  sessionId: string,
  options?: { revisionInstruction?: string },
) {
  await inngest.send({
    name: FORM_PLAN_REQUESTED,
    data: jobEventData(sessionId, options),
  });
}

export async function dispatchGoogleFormCreation(sessionId: string) {
  await inngest.send({
    name: FORM_GOOGLE_REQUESTED,
    data: jobEventData(sessionId),
  });
}
