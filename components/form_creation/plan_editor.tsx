"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createEmptyQuestion } from "@/lib/forms/plan_utils";
import type { FormPlan, FormPlanQuestion, FormQuestionType } from "@/lib/forms/types";
import { cn } from "@/lib/utils";

const QUESTION_TYPES: FormQuestionType[] = [
  "text",
  "long_text",
  "email",
  "phone",
  "number",
  "date",
  "single_choice",
  "multi_choice",
  "scale",
  "file",
];

type PlanEditorLabels = {
  title: string;
  description: string;
  descriptionHint: string;
  descriptionPlaceholder: string;
  regenerateDescription: string;
  regeneratingDescription: string;
  addQuestion: string;
  confirm: string;
  required: string;
  questionLabel: string;
  questionType: string;
  options: string;
  removeQuestion: string;
  dragHandle: string;
  typeLabels: Record<FormQuestionType, string>;
};

type PlanEditorProps = {
  plan: FormPlan;
  labels: PlanEditorLabels;
  onChange: (plan: FormPlan) => void;
  onConfirm?: () => void;
  isConfirming?: boolean;
  confirmError?: string | null;
  consentBlock?: React.ReactNode;
  hideTitle?: boolean;
  hideConfirm?: boolean;
  onRegenerateDescription?: () => void;
  isRegeneratingDescription?: boolean;
  descriptionError?: string | null;
};

type SortableQuestionCardProps = {
  question: FormPlanQuestion;
  index: number;
  labels: PlanEditorLabels;
  onUpdate: (patch: Partial<FormPlanQuestion>) => void;
  onRemove: () => void;
};

function SortableQuestionCard({
  question,
  index,
  labels,
  onUpdate,
  onRemove,
}: SortableQuestionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-xl border border-border bg-card shadow-sm transition-shadow",
        isDragging && "z-10 shadow-lg ring-2 ring-primary/20",
        !isDragging && "hover:border-border/80 hover:shadow-md",
      )}
    >
      <div className="flex items-start gap-2 p-3">
        <button
          type="button"
          className="mt-1 flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
          aria-label={labels.dragHandle}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              {index + 1}
            </span>
            <Input
              value={question.label}
              placeholder={labels.questionLabel}
              onChange={(e) => onUpdate({ label: e.target.value })}
              className="h-9 border-transparent bg-muted/40 px-2 font-medium shadow-none focus-visible:border-input focus-visible:bg-background"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onRemove}
              aria-label={labels.removeQuestion}
              className="shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <Select
              value={question.type}
              onValueChange={(value) =>
                onUpdate({ type: value as FormQuestionType })
              }
            >
              <SelectTrigger className="w-full bg-muted/30">
                <SelectValue placeholder={labels.questionType}>
                  {labels.typeLabels[question.type]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {QUESTION_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {labels.typeLabels[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <label className="flex items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/20 px-3 py-2 text-sm sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
              <span className="text-muted-foreground">{labels.required}</span>
              <Switch
                checked={question.required}
                onCheckedChange={(checked) => onUpdate({ required: checked })}
              />
            </label>
          </div>

          {(question.type === "single_choice" ||
            question.type === "multi_choice") && (
            <Textarea
              value={(question.options ?? []).join("\n")}
              onChange={(e) =>
                onUpdate({
                  options: e.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean),
                })
              }
              placeholder={labels.options}
              rows={3}
              className="resize-none border-dashed bg-muted/20 text-sm"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function PlanEditor({
  plan,
  labels,
  onChange,
  onConfirm,
  isConfirming = false,
  confirmError,
  consentBlock,
  hideTitle = false,
  hideConfirm = false,
  onRegenerateDescription,
  isRegeneratingDescription = false,
  descriptionError,
}: PlanEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function updateQuestion(index: number, patch: Partial<FormPlanQuestion>) {
    const questions = plan.questions.map((q, i) =>
      i === index ? { ...q, ...patch } : q,
    );
    onChange({ ...plan, questions });
  }

  function removeQuestion(index: number) {
    onChange({
      ...plan,
      questions: plan.questions.filter((_, i) => i !== index),
    });
  }

  function addQuestion() {
    onChange({
      ...plan,
      questions: [...plan.questions, createEmptyQuestion()],
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = plan.questions.findIndex((q) => q.id === active.id);
    const newIndex = plan.questions.findIndex((q) => q.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onChange({
      ...plan,
      questions: arrayMove(plan.questions, oldIndex, newIndex),
    });
  }

  return (
    <div className="space-y-4">
      {!hideTitle && (
        <div className="space-y-2">
          <Label htmlFor="plan-title">{labels.title}</Label>
          <Input
            id="plan-title"
            value={plan.title}
            onChange={(e) => onChange({ ...plan, title: e.target.value })}
          />
        </div>
      )}

      <div className="space-y-2 rounded-xl border border-border bg-card p-3 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <Label htmlFor="plan-description">{labels.description}</Label>
            <p className="text-xs text-muted-foreground">{labels.descriptionHint}</p>
          </div>
          {onRegenerateDescription && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRegenerateDescription}
              disabled={isRegeneratingDescription}
              className="shrink-0 gap-1.5"
            >
              <Sparkles className="size-3.5" />
              {isRegeneratingDescription
                ? labels.regeneratingDescription
                : labels.regenerateDescription}
            </Button>
          )}
        </div>
        <Textarea
          id="plan-description"
          value={plan.description}
          onChange={(e) => onChange({ ...plan, description: e.target.value })}
          rows={2}
          placeholder={labels.descriptionPlaceholder}
          className="resize-none bg-muted/20 text-sm"
          disabled={isRegeneratingDescription}
        />
        {descriptionError && (
          <p className="text-sm text-destructive">{descriptionError}</p>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={plan.questions.map((q) => q.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {plan.questions.map((question, index) => (
              <SortableQuestionCard
                key={question.id}
                question={question}
                index={index}
                labels={labels}
                onUpdate={(patch) => updateQuestion(index, patch)}
                onRemove={() => removeQuestion(index)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        type="button"
        variant="outline"
        onClick={addQuestion}
        className="w-full border-dashed"
      >
        <Plus className="size-4" />
        {labels.addQuestion}
      </Button>

      {consentBlock}

      {confirmError && (
        <p className="text-sm text-destructive">{confirmError}</p>
      )}

      {!hideConfirm && onConfirm && (
        <Button
          type="button"
          onClick={onConfirm}
          disabled={isConfirming || plan.questions.length === 0}
          className="w-full"
        >
          {isConfirming ? "…" : labels.confirm}
        </Button>
      )}
    </div>
  );
}
