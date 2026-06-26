"use client";

import {
  Check,
  ClipboardList,
  FilePlus,
  FileText,
  LayoutList,
  ListOrdered,
  Loader2,
  Settings2,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo } from "react";

import type { JobProgress, SessionStatus } from "@/lib/forms/types";
import {
  resolveUserWorkflowStep,
  type UserWorkflowStepId,
} from "@/lib/forms/workflow_steps";
import { cn } from "@/lib/utils";

type WorkflowStepLabels = Record<UserWorkflowStepId, string>;

type WorkflowProgressCanvasProps = {
  status: SessionStatus;
  progress: JobProgress | null;
  phase: "planning" | "generating";
  stepLabels: WorkflowStepLabels;
  title: string;
  subtitle: string;
};

type WorkflowNodeDef = {
  stepId: UserWorkflowStepId;
  icon: LucideIcon;
  desktop: { x: number; y: number };
};

const PLANNING_NODES: WorkflowNodeDef[] = [
  { stepId: "brief", icon: ClipboardList, desktop: { x: 6, y: 10 } },
  { stepId: "design", icon: LayoutList, desktop: { x: 68, y: 8 } },
  { stepId: "setup", icon: FileText, desktop: { x: 34, y: 62 } },
];

const GENERATING_NODES: WorkflowNodeDef[] = [
  { stepId: "config", icon: Settings2, desktop: { x: 6, y: 8 } },
  { stepId: "create", icon: FilePlus, desktop: { x: 68, y: 10 } },
  { stepId: "arrange", icon: ListOrdered, desktop: { x: 72, y: 48 } },
  { stepId: "finish", icon: Check, desktop: { x: 28, y: 68 } },
];

const STEP_ICONS: Record<UserWorkflowStepId, LucideIcon> = {
  brief: ClipboardList,
  design: LayoutList,
  setup: FileText,
  config: Settings2,
  create: FilePlus,
  arrange: ListOrdered,
  finish: Check,
};

function buildDesktopPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const x1 = from.x + 11;
  const y1 = from.y + 6;
  const x2 = to.x + 11;
  const y2 = to.y + 6;
  const midX = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
}

type StepState = "done" | "active" | "pending";

function getStepState(index: number, activeIndex: number, isComplete: boolean): StepState {
  if (isComplete || activeIndex > index) return "done";
  if (activeIndex === index) return "active";
  return "pending";
}

type WorkflowNodeCardProps = {
  label: string;
  icon: LucideIcon;
  state: StepState;
  detail?: string;
  className?: string;
  style?: React.CSSProperties;
};

function WorkflowNodeCard({
  label,
  icon: Icon,
  state,
  detail,
  className,
  style,
}: WorkflowNodeCardProps) {
  return (
    <div
      className={cn(
        "relative z-10 w-[11rem] max-w-[44vw] rounded-lg border bg-card p-3 shadow-sm transition-all duration-300 sm:w-[12rem]",
        state === "active" && "border-foreground/15 shadow-md ring-1 ring-foreground/10",
        state === "done" && "border-border bg-muted/20",
        state === "pending" && "border-border/80 bg-card/80 opacity-75",
        className,
      )}
      style={style}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30",
            state === "active" && "border-foreground/10 bg-background text-foreground",
            state === "done" && "border-brand/20 bg-brand/5 text-brand",
            state === "pending" && "border-transparent text-muted-foreground",
          )}
        >
          {state === "active" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : state === "done" ? (
            <Check className="size-3.5" />
          ) : (
            <Icon className="size-3.5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-xs font-medium leading-snug",
              state === "active" && "text-foreground",
              state === "done" && "text-foreground",
              state === "pending" && "text-muted-foreground",
            )}
          >
            {label}
          </p>
          {detail && state === "active" && (
            <p className="mt-0.5 text-[10px] tabular-nums text-muted-foreground">
              {detail}
            </p>
          )}
        </div>
      </div>
      {state === "active" && (
        <div className="workflow-shimmer pointer-events-none absolute inset-x-3 bottom-2 h-px overflow-hidden rounded-full bg-border">
          <div className="workflow-shimmer-bar h-full w-1/3 rounded-full bg-foreground/30" />
        </div>
      )}
    </div>
  );
}

function MobileConnector({ active, done }: { active: boolean; done: boolean }) {
  return (
    <div className="ml-[1rem] flex h-7 w-px flex-col items-center">
      <div
        className={cn(
          "h-full w-px transition-colors duration-300",
          done ? "bg-foreground/25" : active ? "bg-foreground/15" : "bg-border",
        )}
      />
      {active && (
        <div className="workflow-flow-dot size-1 -translate-y-3.5 rounded-full bg-foreground/40" />
      )}
    </div>
  );
}

export function WorkflowProgressCanvas({
  status,
  progress,
  phase,
  stepLabels,
  title,
  subtitle,
}: WorkflowProgressCanvasProps) {
  const { steps, activeIndex, isComplete } = resolveUserWorkflowStep(
    phase,
    progress,
  );

  const nodes = useMemo(() => {
    const layout = phase === "planning" ? PLANNING_NODES : GENERATING_NODES;
    return steps.map((step) => {
      const node = layout.find((item) => item.stepId === step.id);
      return {
        stepId: step.id,
        icon: node?.icon ?? STEP_ICONS[step.id],
        desktop: node?.desktop ?? { x: 10, y: 10 },
      };
    });
  }, [phase, steps]);

  const nodeStates = useMemo(
    () => nodes.map((_, index) => getStepState(index, activeIndex, isComplete)),
    [nodes, activeIndex, isComplete],
  );

  if (status !== "planning" && status !== "generating") {
    return null;
  }

  function formatLabel(stepId: UserWorkflowStepId) {
    return stepLabels[stepId];
  }

  function formatDetail(stepId: UserWorkflowStepId, index: number) {
    if (
      stepId === "arrange" &&
      nodeStates[index] === "active" &&
      progress?.current != null &&
      progress.total != null
    ) {
      return `${progress.current} / ${progress.total}`;
    }
    return undefined;
  }

  return (
    <div className="flex h-full min-h-[22rem] flex-col overflow-hidden rounded-xl border border-border bg-muted/10">
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <Workflow className="size-4 text-muted-foreground" />
          <p className="text-sm font-medium">{title}</p>
        </div>
        <p className="mt-0.5 pl-6 text-xs text-muted-foreground">{subtitle}</p>
      </div>

      {/* Desktop — workflow canvas */}
      <div className="relative hidden min-h-[26rem] flex-1 md:block">
        <div
          className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-border/70 bg-[radial-gradient(circle_at_1px_1px,_var(--border)_1px,_transparent_0)] bg-size-[16px_16px] opacity-40"
          aria-hidden
        />

        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {nodes.slice(0, -1).map((node, index) => {
            const next = nodes[index + 1]!;
            const edgeState = nodeStates[index + 1];
            const isEdgeActive = edgeState === "active";
            const isEdgeDone = edgeState === "done" || nodeStates[index] === "done";

            return (
              <path
                key={`${node.stepId}-${next.stepId}`}
                d={buildDesktopPath(node.desktop, next.desktop)}
                fill="none"
                strokeWidth="0.25"
                strokeDasharray={isEdgeActive ? "1.5 1.2" : "0"}
                className={cn(
                  "transition-all duration-500",
                  isEdgeDone && "stroke-foreground/25",
                  isEdgeActive && "workflow-edge-flow stroke-foreground/35",
                  !isEdgeDone && !isEdgeActive && "stroke-border",
                )}
              />
            );
          })}
        </svg>

        {nodes.map((node, index) => (
          <WorkflowNodeCard
            key={node.stepId}
            label={formatLabel(node.stepId)}
            icon={node.icon}
            state={nodeStates[index]!}
            detail={formatDetail(node.stepId, index)}
            className="absolute"
            style={{
              left: `${node.desktop.x}%`,
              top: `${node.desktop.y}%`,
            }}
          />
        ))}
      </div>

      {/* Mobile — vertical pipeline */}
      <div className="flex flex-1 flex-col overflow-y-auto p-4 md:hidden">
        {nodes.map((node, index) => (
          <div key={node.stepId}>
            <WorkflowNodeCard
              label={formatLabel(node.stepId)}
              icon={node.icon}
              state={nodeStates[index]!}
              detail={formatDetail(node.stepId, index)}
              className="w-full max-w-none"
            />
            {index < nodes.length - 1 && (
              <MobileConnector
                active={nodeStates[index + 1] === "active"}
                done={nodeStates[index + 1] === "done"}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
