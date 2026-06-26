import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "form-go" });

export const FORM_PLAN_REQUESTED = "form/plan.requested" as const;
export const FORM_GOOGLE_REQUESTED = "form/google.requested" as const;

export type FormJobEventData = {
  sessionId: string;
  attemptId: string;
  revisionInstruction?: string;
};
