import { formCreationChannel } from "@/lib/inngest/channels/form_creation";
import { inngest, FORM_PLAN_REQUESTED } from "@/lib/inngest/client";
import { runPlanGenerationJob, runPlanRevisionJob } from "@/lib/forms/sessions";
import type { JobProgress } from "@/lib/forms/job_progress";

async function publishProgress(sessionId: string, progress: JobProgress) {
  try {
    const channel = formCreationChannel({ sessionId });
    await inngest.realtime.publish(channel.progress, progress);
  } catch (error) {
    console.warn("[inngest] realtime publish failed:", error);
  }
}

export const formPlanGenerate = inngest.createFunction(
  {
    id: "form-plan-generate",
    concurrency: { limit: 1, key: "event.data.sessionId" },
    retries: 2,
    triggers: [{ event: FORM_PLAN_REQUESTED }],
  },
  async ({ event, step }) => {
    const sessionId = event.data.sessionId as string;
    const revisionInstruction =
      typeof event.data.revisionInstruction === "string"
        ? event.data.revisionInstruction.trim()
        : "";

    await step.run("generate-plan", async () => {
      const publish = async (progress: JobProgress) => {
        await publishProgress(sessionId, progress);
      };

      if (revisionInstruction) {
        await runPlanRevisionJob(sessionId, revisionInstruction, publish);
      } else {
        await runPlanGenerationJob(sessionId, publish);
      }
    });
  },
);
