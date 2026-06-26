import type { StoredChatMessage } from "@/lib/forms/chat_messages";

export type FormQuestionType =
  | "text"
  | "email"
  | "phone"
  | "number"
  | "date"
  | "long_text"
  | "single_choice"
  | "multi_choice"
  | "scale"
  | "file";

export type FormPlanQuestion = {
  id: string;
  label: string;
  type: FormQuestionType;
  required: boolean;
  options?: string[];
  googleItemId?: string;
};

export type FormPlan = {
  title: string;
  description: string;
  questions: FormPlanQuestion[];
};

export type ClarifyAnswers = {
  audience: "public" | "internal" | "clients";
  anonymous: boolean;
  attachments: boolean;
};

export type SessionStatus =
  | "clarifying"
  | "planning"
  | "plan_ready"
  | "generating"
  | "ready"
  | "failed";

export type JobPhase = "planning" | "generating";

export type JobStepId =
  | "load_session"
  | "prepare_prompt"
  | "call_ai"
  | "parse_plan"
  | "save_plan"
  | "connect_google"
  | "create_form_shell"
  | "add_description"
  | "add_questions"
  | "save_record"
  | "complete";

export type JobProgress = {
  phase: JobPhase;
  step: JobStepId;
  current?: number;
  total?: number;
  updatedAt: string;
};

export type FormCreationSession = {
  id: string;
  organizationId: string;
  userId: string;
  initialPrompt: string;
  title: string | null;
  locale: string;
  status: SessionStatus;
  clarifyAnswers: ClarifyAnswers | null;
  plan: FormPlan | null;
  confirmedPlan: FormPlan | null;
  googleFormId: string | null;
  googleEditUrl: string | null;
  googleResponderUrl: string | null;
  googleEmbedUrl: string | null;
  googleDriveFileId: string | null;
  formId: string | null;
  errorMessage: string | null;
  jobProgress: JobProgress | null;
  chatMessages: StoredChatMessage[];
  createdAt: Date;
  updatedAt: Date;
};
