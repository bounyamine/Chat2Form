"use client";

import { Check, Circle, Loader2 } from "lucide-react";
import { useMemo } from "react";

import type { JobProgress, JobStepId, SessionStatus } from "@/lib/forms/types";
import { cn } from "@/lib/utils";

type StepLabels = Record<JobStepId, string>;

type JobProgressPanelProps = {
  status: SessionStatus;
  progress: JobProgress | null;
  phase: "planning" | "generating";
  stepLabels: StepLabels;
  liveLabel?: string;
};

const PLANNING_STEPS: JobStepId[] = [
  "load_session",
  "prepare_prompt",
  "call_ai",
  "parse_plan",
  "save_plan",
  "complete",
];

const GENERATING_STEPS: JobStepId[] = [
  "load_session",
  "connect_google",
  "create_form_shell",
  "add_questions",
  "save_record",
  "complete",
];

function stepIndex(steps: JobStepId[], step: JobStepId) {
  return steps.indexOf(step);
}

export function JobProgressPanel({
  status,
  progress,
  phase,
  stepLabels,
  liveLabel,
}: JobProgressPanelProps) {
  const steps = phase === "planning" ? PLANNING_STEPS : GENERATING_STEPS;
  const activeStep = progress?.step ?? steps[0]!;
  const activeIndex = stepIndex(steps, activeStep);
  const headerLabel = progress?.step
    ? stepLabels[activeStep]
    : (liveLabel ?? stepLabels[activeStep]);

  const visibleSteps = useMemo(() => {
    return steps.filter((step) => step !== "complete");
  }, [steps]);

  if (status !== "planning" && status !== "generating") {
    return null;
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Loader2 className="size-4 animate-spin text-brand" />
        <span>{headerLabel}</span>
      </div>

      <ol className="space-y-2">
        {visibleSteps.map((step, index) => {
          const isDone = activeIndex > index || activeStep === "complete";
          const isActive = activeStep === step;
          const label =
            step === "add_questions" &&
            isActive &&
            progress?.current != null &&
            progress.total != null
              ? `${stepLabels[step]} (${progress.current}/${progress.total})`
              : stepLabels[step];

          return (
            <li
              key={step}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                isDone && "text-foreground",
                isActive && !isDone && "font-medium text-foreground",
                !isDone && !isActive && "text-muted-foreground/70",
              )}
            >
              {isDone ? (
                <Check className="size-3.5 shrink-0 text-brand" />
              ) : isActive ? (
                <Loader2 className="size-3.5 shrink-0 animate-spin text-brand" />
              ) : (
                <Circle className="size-3.5 shrink-0 opacity-40" />
              )}
              <span>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
