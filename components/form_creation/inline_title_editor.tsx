"use client";

import { Pencil } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type InlineTitleEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  renameHint: string;
  disabled?: boolean;
  className?: string;
};

export function InlineTitleEditor({
  value,
  onChange,
  placeholder,
  renameHint,
  disabled = false,
  className,
}: InlineTitleEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [isEditing]);

  function startEditing() {
    setDraft(value);
    setIsEditing(true);
  }

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== value) {
      onChange(trimmed);
    }
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <Input
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
          if (event.key === "Escape") {
            setIsEditing(false);
          }
        }}
        className={cn(
          "h-8 max-w-md border border-border bg-background px-2 text-base font-semibold shadow-sm focus-visible:ring-1",
          className,
        )}
        aria-label={renameHint}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && startEditing()}
      title={renameHint}
      className={cn(
        "group flex min-w-0 max-w-md items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition-colors",
        disabled ? "cursor-default" : "hover:bg-muted/60",
        className,
      )}
    >
      <span className="truncate text-base font-semibold tracking-tight">
        {value || placeholder}
      </span>
      {!disabled && (
        <Pencil className="size-3.5 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
      )}
    </button>
  );
}
