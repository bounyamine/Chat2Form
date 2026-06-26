import type { JobProgress, JobStepId } from "@/lib/forms/types";

export type UserWorkflowStepId =
  | "brief"
  | "design"
  | "setup"
  | "config"
  | "create"
  | "arrange"
  | "finish";

export type UserWorkflowStep = {
  id: UserWorkflowStepId;
  jobSteps: JobStepId[];
};

export const PLANNING_USER_STEPS: UserWorkflowStep[] = [
  {
    id: "brief",
    jobSteps: ["load_session", "prepare_prompt"],
  },
  {
    id: "design",
    jobSteps: ["call_ai", "parse_plan"],
  },
  {
    id: "setup",
    jobSteps: ["save_plan"],
  },
];

export const GENERATING_USER_STEPS: UserWorkflowStep[] = [
  {
    id: "config",
    jobSteps: ["load_session", "connect_google"],
  },
  {
    id: "create",
    jobSteps: ["create_form_shell"],
  },
  {
    id: "arrange",
    jobSteps: ["add_questions", "add_description"],
  },
  {
    id: "finish",
    jobSteps: ["save_record"],
  },
];

function getUserSteps(phase: "planning" | "generating") {
  return phase === "planning" ? PLANNING_USER_STEPS : GENERATING_USER_STEPS;
}

export function resolveUserWorkflowStep(
  phase: "planning" | "generating",
  progress: JobProgress | null,
) {
  const steps = getUserSteps(phase);
  const activeJobStep = progress?.step ?? steps[0]!.jobSteps[0]!;

  if (activeJobStep === "complete") {
    return {
      steps,
      activeIndex: steps.length,
      isComplete: true,
    };
  }

  const activeIndex = steps.findIndex((step) =>
    step.jobSteps.includes(activeJobStep),
  );

  return {
    steps,
    activeIndex: activeIndex >= 0 ? activeIndex : 0,
    isComplete: false,
  };
}
