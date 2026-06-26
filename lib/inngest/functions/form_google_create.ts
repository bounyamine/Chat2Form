import { formCreationChannel } from "@/lib/inngest/channels/form_creation";
import { inngest, FORM_GOOGLE_REQUESTED } from "@/lib/inngest/client";
import {
  runGoogleFormConnectPhase,
  runGoogleFormFinalizePhase,
  runGoogleFormQuestionsPhase,
  runGoogleFormShellPhase,
  runGoogleJobLoadPhase,
} from "@/lib/forms/google_job_phases";
import type { JobProgress } from "@/lib/forms/job_progress";

async function publishProgress(sessionId: string, progress: JobProgress) {
  try {
    const channel = formCreationChannel({ sessionId });
    await inngest.realtime.publish(channel.progress, progress);
  } catch (error) {
    console.warn("[inngest] realtime publish failed:", error);
  }
}

export const formGoogleCreate = inngest.createFunction(
  {
    id: "form-google-create",
    concurrency: { limit: 1, key: "event.data.sessionId" },
    retries: 2,
    triggers: [{ event: FORM_GOOGLE_REQUESTED }],
  },
  async ({ event, step }) => {
    const sessionId = event.data.sessionId as string;
    const publish = (progress: JobProgress) =>
      publishProgress(sessionId, progress);

    const loadResult = await step.run("load-session", () =>
      runGoogleJobLoadPhase(sessionId, publish),
    );
    if (loadResult.done) return;

    const connectResult = await step.run("connect-google", () =>
      runGoogleFormConnectPhase(sessionId, publish),
    );

    await step.run("create-form-shell", () =>
      runGoogleFormShellPhase(sessionId, connectResult.userId, publish),
    );

    await step.run("add-questions", () =>
      runGoogleFormQuestionsPhase(sessionId, publish),
    );

    await step.run("save-record", () =>
      runGoogleFormFinalizePhase(sessionId, publish),
    );
  },
);
