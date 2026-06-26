"use client";

import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type CreationChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  variant?: "bubble" | "plan_ready" | "thinking";
  title?: string;
};

type PlanRevisionChatProps = {
  messages: CreationChatMessage[];
  onSubmit: (instruction: string) => Promise<void>;
  isSubmitting: boolean;
  disabled?: boolean;
  labels: {
    placeholder: string;
    submit: string;
    hint: string;
  };
};

export function ChatThinkingBubble() {
  return (
    <div className="flex justify-start">
      <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1" aria-label="Thinking">
          <span className="chat-typing-dot size-1.5 rounded-full bg-muted-foreground/60" />
          <span className="chat-typing-dot chat-typing-dot-delay-1 size-1.5 rounded-full bg-muted-foreground/60" />
          <span className="chat-typing-dot chat-typing-dot-delay-2 size-1.5 rounded-full bg-muted-foreground/60" />
        </div>
      </div>
    </div>
  );
}

export function CreationChatMessageList({
  messages,
}: {
  messages: CreationChatMessage[];
}) {
  if (messages.length === 0) return null;

  return (
    <div className="space-y-3">
      {messages.map((message) => {
        if (message.variant === "thinking") {
          return <ChatThinkingBubble key={message.id} />;
        }

        if (message.variant === "plan_ready") {
          return (
            <div key={message.id} className="flex justify-start">
              <div className="max-w-[92%] rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                  <div>
                    <p className="text-sm font-medium">
                      {message.title ?? message.content}
                    </p>
                    {message.title && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {message.content}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div
            key={message.id}
            className={cn(
              "flex animate-in fade-in-0 slide-in-from-bottom-2 duration-200",
              message.role === "user" ? "justify-end" : "justify-start",
            )}
          >
            <div
              className={cn(
                "max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                message.role === "user"
                  ? "rounded-tr-sm bg-brand text-brand-foreground"
                  : "rounded-tl-sm border border-border bg-card text-foreground",
              )}
            >
              {message.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PlanRevisionInput({
  onSubmit,
  isSubmitting,
  disabled = false,
  labels,
}: Omit<PlanRevisionChatProps, "messages">) {
  const [instruction, setInstruction] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const value = instruction.trim();
    if (value.length < 3) {
      setError(labels.hint);
      return;
    }

    setInstruction("");

    try {
      await onSubmit(value);
    } catch {
      // Revision errors are shown in the chat thread.
    }
  }

  return (
    <div className="space-y-2">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      >
        <Textarea
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          placeholder={labels.placeholder}
          rows={3}
          disabled={disabled || isSubmitting}
          className="min-h-[4.5rem] resize-none border-0 bg-transparent px-4 py-3 text-sm shadow-none focus-visible:ring-0"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2.5">
          <span className="text-xs text-muted-foreground">{labels.hint}</span>
          <Button
            type="submit"
            size="sm"
            disabled={disabled || isSubmitting || instruction.trim().length < 3}
          >
            {isSubmitting ? "…" : labels.submit}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </form>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function useChatAutoScroll(deps: unknown[]) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;

    const frame = requestAnimationFrame(() => {
      node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    });

    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scroll when chat updates
  }, deps);

  return scrollRef;
}

export function PlanRevisionChat({
  messages,
  onSubmit,
  isSubmitting,
  disabled = false,
  labels,
}: PlanRevisionChatProps) {
  return (
    <div className="space-y-3">
      <CreationChatMessageList messages={messages} />
      <PlanRevisionInput
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        disabled={disabled}
        labels={labels}
      />
    </div>
  );
}
