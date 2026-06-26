"use client";

import {
  ArrowLeft,
  ExternalLink,
  File,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { InlineTitleEditor } from "@/components/form_creation/inline_title_editor";
import { TopbarUserMenu } from "@/components/dashboard/topbar_user_menu";
import { LanguageSwitcher } from "@/components/locale/language_switcher";
import { ThemeToggle } from "@/components/theme/theme_toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { SessionStatus } from "@/lib/forms/types";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { cn } from "@/lib/utils";

type FormCreationTopbarProps = {
  title: string;
  onTitleChange: (title: string) => void;
  status: SessionStatus;
  labels: Dictionary["dashboard"]["formCreation"];
  authLabels: {
    settings: string;
    signOut: string;
    account: string;
    notifications: string;
  };
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  canEditTitle: boolean;
  isConfirming: boolean;
  isRetrying: boolean;
  onConfirm?: () => void;
  onRetry?: () => void;
  googleEditUrl?: string | null;
  formId?: string | null;
  canConfirm: boolean;
};

const STATUS_VARIANT: Record<
  SessionStatus,
  "secondary" | "outline" | "default" | "destructive"
> = {
  clarifying: "secondary",
  planning: "secondary",
  plan_ready: "outline",
  generating: "secondary",
  ready: "default",
  failed: "destructive",
};

export function FormCreationTopbar({
  title,
  onTitleChange,
  status,
  labels,
  authLabels,
  user,
  canEditTitle,
  isConfirming,
  isRetrying,
  onConfirm,
  onRetry,
  googleEditUrl,
  formId,
  canConfirm,
}: FormCreationTopbarProps) {
  const { toolbar } = labels;
  const statusLabel = toolbar.status[status];
  const isBusy = status === "planning" || status === "generating";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-sm sm:gap-3 sm:px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="shrink-0 text-muted-foreground"
        nativeButton={false}
        render={<Link href="/app" aria-label={toolbar.back} />}
      >
        <ArrowLeft className="size-4" />
      </Button>

      <Separator orientation="vertical" className="hidden h-5 sm:block" />

      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <File className="hidden size-4 shrink-0 text-brand sm:block" />
        <InlineTitleEditor
          value={title}
          onChange={onTitleChange}
          placeholder={toolbar.untitled}
          renameHint={toolbar.renameHint}
          disabled={!canEditTitle}
        />
        <Badge
          variant={STATUS_VARIANT[status]}
          className={cn(
            "hidden shrink-0 sm:inline-flex",
            status === "ready" && "bg-brand/10 text-brand hover:bg-brand/10",
            isBusy && "animate-pulse",
          )}
        >
          {isBusy && <Loader2 className="size-3 animate-spin" />}
          {statusLabel}
        </Badge>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        {status === "plan_ready" && onConfirm && (
          <Button
            size="sm"
            className="h-8 gap-1.5 px-3"
            onClick={onConfirm}
            disabled={isConfirming || !canConfirm}
          >
            {isConfirming ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : null}
            <span className="hidden sm:inline">{labels.plan.confirm}</span>
            <span className="sm:hidden">{toolbar.createShort}</span>
          </Button>
        )}

        {status === "ready" && googleEditUrl && (
          <Button
            variant="outline"
            size="sm"
            className="hidden h-8 sm:inline-flex"
            nativeButton={false}
            render={
              <a
                href={googleEditUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            {labels.preview.openInGoogle}
            <ExternalLink className="size-3.5" />
          </Button>
        )}

        {status === "ready" && formId && (
          <Button
            size="sm"
            className="h-8"
            nativeButton={false}
            render={<Link href={`/app/forms/${formId}`} />}
          >
            {labels.preview.viewForm}
          </Button>
        )}

        {status === "failed" && onRetry && (
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            onClick={onRetry}
            disabled={isRetrying}
          >
            {isRetrying ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RotateCcw className="size-3.5" />
            )}
            {labels.status.retry}
          </Button>
        )}

        <LanguageSwitcher />
        <ThemeToggle />
        <TopbarUserMenu user={user} labels={authLabels} />
      </div>
    </header>
  );
}
