"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useGroupRef, type Layout } from "react-resizable-panels";
import { CheckCircle2 } from "lucide-react";

import { ClarifyAnswersSummary } from "@/components/form_creation/clarify_answers_summary";
import { ClarifyWizard } from "@/components/form_creation/clarify_wizard";
import { FormCreationTopbar } from "@/components/form_creation/form_creation_topbar";
import { GoogleConsentBanner } from "@/components/form_creation/google_consent_banner";
import { GoogleFormEmbed } from "@/components/form_creation/google_form_embed";
import {
  CreationChatMessageList,
  ChatThinkingBubble,
  PlanRevisionInput,
  useChatAutoScroll,
  type CreationChatMessage,
} from "@/components/form_creation/plan_revision_chat";
import { PlanEditor } from "@/components/form_creation/plan_editor";
import { PlanRevisionOverlay } from "@/components/form_creation/plan_revision_overlay";
import { WorkflowProgressCanvas } from "@/components/form_creation/workflow_progress_canvas";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFormCreationProgress } from "@/hooks/use_form_creation_progress";
import { parseClarifyAnswers } from "@/lib/forms/clarify_questions";
import type { FormCreationSession, FormPlan } from "@/lib/forms/types";
import type { StoredChatMessage } from "@/lib/forms/chat_messages";
import {
  getGoogleFormErrorCode,
  getGoogleFormErrorDetail,
} from "@/lib/google/forms/errors";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

function toCreationMessage(message: StoredChatMessage): CreationChatMessage {
  return {
    id: message.id,
    role: message.role,
    content: message.content,
    variant: message.variant,
    title: message.title,
  };
}

async function persistChatMessages(
  sessionId: string,
  messages: StoredChatMessage[],
) {
  if (messages.length === 0) return;

  try {
    const response = await fetch(`/api/forms/create/${sessionId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    if (!response.ok) {
      console.warn("[chat] persist failed:", response.status);
    }
  } catch (error) {
    console.warn("[chat] persist failed:", error);
  }
}

function mergeChatWithEphemeral(
  persisted: StoredChatMessage[],
  current: CreationChatMessage[],
): CreationChatMessage[] {
  const thinking = current.filter((message) => message.variant === "thinking");
  const byId = new Map<string, CreationChatMessage>();

  for (const message of persisted) {
    byId.set(message.id, toCreationMessage(message));
  }
  for (const message of thinking) {
    byId.set(message.id, message);
  }

  return Array.from(byId.values()).sort((left, right) => {
    const leftAt =
      persisted.find((message) => message.id === left.id)?.createdAt ?? "";
    const rightAt =
      persisted.find((message) => message.id === right.id)?.createdAt ?? "";
    if (leftAt && rightAt) return leftAt.localeCompare(rightAt);
    return 0;
  });
}

async function parseJsonResponse(response: Response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function truncatePrompt(prompt: string, max = 48) {
  const trimmed = prompt.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trim()}…`;
}

const CREATION_LAYOUT_KEY = "form-go:creation-split";
const DEFAULT_CREATION_LAYOUT: Layout = { assistant: 40, plan: 60 };

function readStoredLayout(): Layout | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CREATION_LAYOUT_KEY);
    if (!raw) return null;
    const layout = JSON.parse(raw) as Layout;
    if (
      typeof layout.assistant === "number" &&
      typeof layout.plan === "number" &&
      layout.assistant >= 28 &&
      layout.plan >= 35
    ) {
      return layout;
    }
  } catch {
    return null;
  }
  return null;
}

type FormCreationWorkspaceProps = {
  sessionId: string;
  initialSession: FormCreationSession;
  locale: Locale;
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
  hasGoogleFormsAccess: boolean;
};

export function FormCreationWorkspace({
  sessionId,
  initialSession,
  locale,
  labels,
  authLabels,
  user,
  hasGoogleFormsAccess,
}: FormCreationWorkspaceProps) {
  const [session, setSession] = useState(initialSession);
  const [plan, setPlan] = useState<FormPlan | null>(initialSession.plan);
  const [isSubmittingClarify, setIsSubmittingClarify] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [needsGoogleConsent, setNeedsGoogleConsent] = useState(!hasGoogleFormsAccess);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [revisionMessages, setRevisionMessages] = useState<CreationChatMessage[]>(
    () => (initialSession.chatMessages ?? []).map(toCreationMessage),
  );
  const [isSubmittingRevision, setIsSubmittingRevision] = useState(false);
  const [isRevisingPlan, setIsRevisingPlan] = useState(false);
  const [isRegeneratingDescription, setIsRegeneratingDescription] = useState(false);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleSaveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const awaitingRevisionReply = useRef(false);
  const hasBackfilledPlanReady = useRef(
    (initialSession.chatMessages ?? []).some(
      (message) => message.variant === "plan_ready",
    ),
  );
  const splitGroupRef = useGroupRef();
  const hasRestoredLayout = useRef(false);

  const chatScrollRef = useChatAutoScroll([
    revisionMessages,
    isSubmittingRevision,
    isRevisingPlan,
    session.status,
  ]);

  useLayoutEffect(() => {
    if (hasRestoredLayout.current) return;
    const stored = readStoredLayout();
    if (stored && splitGroupRef.current) {
      splitGroupRef.current.setLayout(stored);
    }
    hasRestoredLayout.current = true;
  }, [splitGroupRef]);

  const returnUrl = `/app/create/${sessionId}`;

  const pollSession = useCallback(async () => {
    try {
      const response = await fetch(`/api/forms/create/${sessionId}`);
      if (!response.ok) return;
      const data = (await parseJsonResponse(response)) as FormCreationSession;
      if (!data.id) return;
      setSession(data);
      if (
        data.plan &&
        (data.status === "plan_ready" ||
          data.status === "ready" ||
          data.status === "failed")
      ) {
        setPlan(data.plan);
      }
      if (data.chatMessages) {
        setRevisionMessages((current) =>
          mergeChatWithEphemeral(data.chatMessages, current),
        );
      }
    } catch (error) {
      console.warn("[session] poll failed:", error);
    }
  }, [sessionId]);

  const { liveProgress, isStale, onJobStarted } = useFormCreationProgress(
    sessionId,
    session,
    pollSession,
  );

  const stepLabels = labels.workflowSteps;
  const planningPhase = session.status === "planning";
  const generatingPhase = session.status === "generating";

  const displayTitle =
    session.title?.trim() ||
    plan?.title?.trim() ||
    truncatePrompt(session.initialPrompt);

  const canEditTitle = !planningPhase && !generatingPhase;

  const canRevisePlan =
    Boolean(plan) &&
    (session.status === "plan_ready" || session.status === "failed") &&
    !planningPhase &&
    !generatingPhase;

  function getErrorMessage(code: string | null) {
    if (!code) return null;
    const errorCode = getGoogleFormErrorCode(code);
    const errors = labels.errors as Record<string, string>;
    const base = errors[errorCode] ?? errorCode;
    const detail = getGoogleFormErrorDetail(code);
    return detail ? `${base} (${detail})` : base;
  }

  useEffect(() => {
    if (session.status !== "plan_ready" || !plan) return;
    if (hasBackfilledPlanReady.current) return;

    hasBackfilledPlanReady.current = true;

    const planReadyMessage: StoredChatMessage = {
      id: `plan-ready-${sessionId}`,
      role: "assistant",
      variant: "plan_ready",
      title: labels.toolbar.planReadyTitle,
      content: labels.toolbar.planReadyDescription,
      createdAt: new Date().toISOString(),
    };

    setRevisionMessages((current) => {
      if (current.some((message) => message.variant === "plan_ready")) {
        return current;
      }
      return [...current, toCreationMessage(planReadyMessage)];
    });
    void persistChatMessages(sessionId, [planReadyMessage]);
  }, [
    session.status,
    plan,
    sessionId,
    labels.toolbar.planReadyTitle,
    labels.toolbar.planReadyDescription,
  ]);

  useEffect(() => {
    if (!awaitingRevisionReply.current) return;

    if (session.status === "plan_ready") {
      awaitingRevisionReply.current = false;
      setIsRevisingPlan(false);

      if (session.errorMessage) {
        setSession((current) => ({ ...current, errorMessage: null }));
        void fetch(`/api/forms/create/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clearError: true }),
        });
      }
    } else if (session.status === "failed") {
      awaitingRevisionReply.current = false;
      setIsRevisingPlan(false);
    }
  }, [session.status, session.errorMessage, sessionId]);

  useEffect(() => {
    if (!plan || !["plan_ready", "ready", "failed"].includes(session.status)) {
      return;
    }

    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      void fetch(`/api/forms/create/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
    }, 600);

    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [plan, session.status, sessionId]);

  async function handleRegenerateDescription() {
    if (!plan) return;

    setIsRegeneratingDescription(true);
    setDescriptionError(null);

    try {
      const response = await fetch(
        `/api/forms/create/${sessionId}/regenerate-description`,
        { method: "POST" },
      );
      const data = await parseJsonResponse(response);

      if (!response.ok) {
        const code =
          typeof data.error === "string" ? data.error : "DESCRIPTION_REGENERATION_FAILED";
        setDescriptionError(getErrorMessage(code));
        return;
      }

      const description =
        typeof data.description === "string" ? data.description : plan.description;
      setPlan({ ...plan, description });
    } catch {
      setDescriptionError(getErrorMessage("DESCRIPTION_REGENERATION_FAILED"));
    } finally {
      setIsRegeneratingDescription(false);
    }
  }

  function handleTitleChange(nextTitle: string) {
    setSession((current) => ({ ...current, title: nextTitle }));
    if (plan) {
      setPlan({ ...plan, title: nextTitle });
    }

    if (titleSaveTimeout.current) clearTimeout(titleSaveTimeout.current);
    titleSaveTimeout.current = setTimeout(() => {
      void fetch(`/api/forms/create/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nextTitle }),
      });
    }, 500);
  }

  async function handleClarifySubmit(answers: Record<string, string>) {
    setIsSubmittingClarify(true);
    try {
      const response = await fetch(`/api/forms/create/${sessionId}/clarify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!response.ok) throw new Error("CLARIFY_FAILED");
      onJobStarted();
      const clarifyAnswers = parseClarifyAnswers(answers);
      setSession((current) => ({
        ...current,
        status: "planning",
        jobProgress: null,
        clarifyAnswers,
      }));
      await pollSession();
    } finally {
      setIsSubmittingClarify(false);
    }
  }

  async function handleRetry() {
    setIsRetrying(true);
    try {
      const response = await fetch(`/api/forms/create/${sessionId}/retry`, {
        method: "POST",
      });
      if (!response.ok) return;
      const data = await response.json();
      onJobStarted();
      setSession((current) => ({
        ...current,
        status: data.status === "generating" ? "generating" : "planning",
        errorMessage: null,
        jobProgress: null,
      }));
      await pollSession();
    } finally {
      setIsRetrying(false);
    }
  }

  async function handleRevisionSubmit(instruction: string) {
    const thinkingId = crypto.randomUUID();
    const userMessage: StoredChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: instruction,
      createdAt: new Date().toISOString(),
    };

    setRevisionMessages((current) => [
      ...current,
      toCreationMessage(userMessage),
      { id: thinkingId, role: "assistant", content: "", variant: "thinking" },
    ]);
    void persistChatMessages(sessionId, [userMessage]);
    setIsSubmittingRevision(true);

    const removeThinking = () => {
      setRevisionMessages((current) =>
        current.filter((message) => message.id !== thinkingId),
      );
    };

    try {
      const response = await fetch(`/api/forms/create/${sessionId}/revise`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction }),
      });

      const data = await parseJsonResponse(response);
      removeThinking();

      if (!response.ok) {
        const errorCode =
          typeof data.error === "string" ? data.error : "REVISION_FAILED";
        const errorMessage: StoredChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: getErrorMessage(errorCode) ?? labels.chat.revisionFailed,
          createdAt: new Date().toISOString(),
        };
        setRevisionMessages((current) => [
          ...current,
          toCreationMessage(errorMessage),
        ]);
        void persistChatMessages(sessionId, [errorMessage]);
        throw new Error("REVISION_FAILED");
      }

      if (data.action === "chat") {
        if (typeof data.reply === "string" && data.reply.trim()) {
          const assistantMessage: StoredChatMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.reply,
            createdAt: new Date().toISOString(),
          };
          setRevisionMessages((current) => [
            ...current,
            toCreationMessage(assistantMessage),
          ]);
        }
        await pollSession();
        return;
      }

      if (data.action === "revise" && data.status === "classified") {
        setIsRevisingPlan(true);
        onJobStarted();
        setSession((current) => ({
          ...current,
          status: "planning",
          jobProgress: null,
          errorMessage: null,
        }));

        const revisionResponse = await fetch(
          `/api/forms/create/${sessionId}/revise`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ instruction, executeRevision: true }),
          },
        );

        const revisionData = await parseJsonResponse(revisionResponse);

        if (
          revisionResponse.ok &&
          revisionData.status === "plan_ready" &&
          revisionData.plan &&
          typeof revisionData.plan === "object"
        ) {
          const revisedPlan = revisionData.plan as FormPlan;
          setPlan(revisedPlan);
          setSession((current) => ({
            ...current,
            status: "plan_ready",
            plan: revisedPlan,
            errorMessage: null,
            jobProgress: null,
          }));
          await pollSession();
          return;
        }

        const errorMessage: StoredChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: labels.chat.revisionFailed,
          createdAt: new Date().toISOString(),
        };
        setRevisionMessages((current) => [
          ...current,
          toCreationMessage(errorMessage),
        ]);
        void persistChatMessages(sessionId, [errorMessage]);
        setSession((current) => ({
          ...current,
          status: "failed",
          errorMessage:
            typeof revisionData.error === "string"
              ? revisionData.error
              : "PLAN_GENERATION_FAILED",
        }));
        await pollSession();
        return;
      }

      if (
        data.status === "plan_ready" &&
        data.plan &&
        typeof data.plan === "object"
      ) {
        const revisedPlan = data.plan as FormPlan;
        setPlan(revisedPlan);
        setSession((current) => ({
          ...current,
          status: "plan_ready",
          plan: revisedPlan,
          errorMessage: null,
          jobProgress: null,
        }));
        await pollSession();
        return;
      }

      awaitingRevisionReply.current = true;
      setIsRevisingPlan(true);
      onJobStarted();
      setSession((current) => ({
        ...current,
        status: "planning",
        jobProgress: null,
        errorMessage: null,
      }));
      await pollSession();
    } catch (error) {
      removeThinking();
      if (error instanceof Error && error.message === "REVISION_FAILED") {
        throw error;
      }
      const errorMessage: StoredChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: labels.chat.revisionFailed,
        createdAt: new Date().toISOString(),
      };
      setRevisionMessages((current) => [
        ...current,
        toCreationMessage(errorMessage),
      ]);
      void persistChatMessages(sessionId, [errorMessage]);
      throw error;
    } finally {
      setIsSubmittingRevision(false);
      setIsRevisingPlan(false);
    }
  }

  async function handleConfirm() {
    if (!plan) return;
    setIsConfirming(true);
    setNeedsGoogleConsent(false);
    setConfirmError(null);

    try {
      const response = await fetch(`/api/forms/create/${sessionId}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      const data = await parseJsonResponse(response);

      if (response.status === 401) {
        window.location.href = `/sign-in?callbackUrl=${encodeURIComponent(returnUrl)}`;
        return;
      }

      if (response.status === 403 && data.error === "GOOGLE_SCOPES_MISSING") {
        setNeedsGoogleConsent(true);
        return;
      }

      if (response.status === 503 && data.error === "DATABASE_UNAVAILABLE") {
        setConfirmError("DATABASE_UNAVAILABLE");
        return;
      }

      if (!response.ok) {
        if (data.error === "INVALID_STATUS") {
          await pollSession();
          setConfirmError("INVALID_STATUS");
          return;
        }
        setConfirmError(String(data.error ?? "CONFIRM_FAILED"));
        return;
      }

      setSession((current) => ({
        ...current,
        status: (data.status as FormCreationSession["status"]) ?? "generating",
        jobProgress: null,
      }));
      onJobStarted();
      await pollSession();
    } catch {
      setConfirmError("CONFIRM_FAILED");
    } finally {
      setIsConfirming(false);
    }
  }

  const consentBlock =
    !hasGoogleFormsAccess || needsGoogleConsent ? (
      <GoogleConsentBanner
        title={labels.consent.title}
        description={labels.consent.description}
        ctaLabel={labels.consent.cta}
        returnUrl={returnUrl}
      />
    ) : null;

  function renderAssistantPanel() {
    const showClarifySummary =
      session.clarifyAnswers && session.status !== "clarifying";

    return (
      <div className="flex h-full min-h-0 flex-col bg-muted/20">
        <div
          ref={chatScrollRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4"
        >
          <div className="flex justify-end">
            <div className="max-w-[92%] rounded-2xl rounded-tr-sm bg-brand px-4 py-3 text-sm leading-relaxed text-brand-foreground shadow-sm">
              {session.initialPrompt}
            </div>
          </div>

          {session.status === "clarifying" && (
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <ClarifyWizard
                locale={locale}
                initialPrompt={session.initialPrompt}
                labels={labels.clarify}
                onSubmit={handleClarifySubmit}
                isSubmitting={isSubmittingClarify}
              />
            </div>
          )}

          {showClarifySummary && (
            <ClarifyAnswersSummary
              answers={session.clarifyAnswers!}
              locale={locale}
              title={labels.clarify.title}
            />
          )}

          <CreationChatMessageList messages={revisionMessages} />

          {isRevisingPlan && planningPhase && <ChatThinkingBubble />}

          {generatingPhase && isStale && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
              <p className="font-medium">{labels.status.staleTitle}</p>
              <p className="mt-1 text-muted-foreground">
                {labels.status.staleDescription}
              </p>
            </div>
          )}

          {session.status === "ready" && (
            <div className="flex items-start gap-3 rounded-xl border border-brand/20 bg-brand/5 p-4">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-medium">{labels.toolbar.publishedTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {labels.toolbar.publishedDescription}
                </p>
              </div>
            </div>
          )}

          {session.status === "failed" && !plan && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <p className="font-medium">{labels.status.failed}</p>
              {session.errorMessage && (
                <p className="mt-1 text-muted-foreground">
                  {getErrorMessage(session.errorMessage)}
                </p>
              )}
            </div>
          )}
        </div>

        {canRevisePlan && (
          <div className="shrink-0 border-t border-border bg-card/90 p-4 backdrop-blur-sm">
            <PlanRevisionInput
              onSubmit={handleRevisionSubmit}
              isSubmitting={isSubmittingRevision}
              labels={{
                placeholder: labels.chat.revisionPlaceholder,
                submit: labels.chat.revisionSubmit,
                hint: labels.chat.revisionHint,
              }}
            />
          </div>
        )}
      </div>
    );
  }

  function renderPlanPanel() {
    const isRevisionInProgress = isRevisingPlan && planningPhase && Boolean(plan);
    const isInitialPlanning = planningPhase && !plan;

    const showPlanEditor =
      plan &&
      (session.status === "plan_ready" ||
        session.status === "ready" ||
        (session.status === "failed" && plan) ||
        isRevisionInProgress);

    return (
      <div className="flex h-full min-h-0 flex-col bg-background">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-medium">
            {session.status === "ready"
              ? labels.preview.title
              : labels.toolbar.planPanelTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {session.status === "ready"
              ? labels.preview.subtitle
              : labels.toolbar.planPanelSubtitle}
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {session.status === "ready" && session.googleEmbedUrl ? (
            <div className="h-full min-h-[20rem] overflow-hidden rounded-xl border border-border bg-background shadow-sm">
              <GoogleFormEmbed
                embedUrl={session.googleEmbedUrl}
                title={plan?.title ?? labels.preview.title}
              />
            </div>
          ) : showPlanEditor ? (
            <div className="relative mx-auto max-w-2xl">
              <div
                className={cn(isRevisionInProgress && "pointer-events-none opacity-60")}
              >
                <PlanEditor
                  plan={plan}
                  labels={labels.plan}
                  onChange={setPlan}
                  hideTitle
                  hideConfirm
                  onRegenerateDescription={handleRegenerateDescription}
                  isRegeneratingDescription={isRegeneratingDescription}
                  descriptionError={descriptionError}
                  confirmError={
                    confirmError ? getErrorMessage(confirmError) : null
                  }
                  consentBlock={
                    session.status === "plan_ready" || session.status === "failed"
                      ? consentBlock
                      : null
                  }
                />
              </div>
              {isRevisionInProgress && (
                <PlanRevisionOverlay label={labels.chat.revisingPlan} />
              )}
            </div>
          ) : isInitialPlanning || generatingPhase ? (
            <WorkflowProgressCanvas
              status={session.status}
              progress={liveProgress}
              phase={planningPhase ? "planning" : "generating"}
              stepLabels={stepLabels}
              title={
                planningPhase
                  ? labels.workflow.planningTitle
                  : labels.workflow.generatingTitle
              }
              subtitle={
                planningPhase
                  ? labels.workflow.planningSubtitle
                  : labels.workflow.generatingSubtitle
              }
            />
          ) : (
            <div className="flex h-full min-h-[16rem] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/10 p-8 text-center">
              <p className="text-sm font-medium">{labels.preview.emptyTitle}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {labels.preview.emptyDescription}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const workspaceBody = (
    <>
      <div className="hidden min-h-0 flex-1 md:flex">
        <ResizablePanelGroup
          groupRef={splitGroupRef}
          id="form-creation-split"
          orientation="horizontal"
          className="min-h-0 flex-1"
          defaultLayout={DEFAULT_CREATION_LAYOUT}
          onLayoutChanged={(layout) => {
            try {
              sessionStorage.setItem(CREATION_LAYOUT_KEY, JSON.stringify(layout));
            } catch {
              // ignore storage errors
            }
          }}
        >
          <ResizablePanel
            id="assistant"
            defaultSize="40%"
            minSize="320px"
            maxSize="55%"
            groupResizeBehavior="preserve-pixel-size"
            className="min-h-0"
          >
            <div className="h-full min-h-0 overflow-hidden border-r border-border">
              {renderAssistantPanel()}
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel
            id="plan"
            defaultSize="60%"
            minSize="35%"
            className="min-h-0"
          >
            <div className="h-full min-h-0 overflow-hidden">
              {renderPlanPanel()}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <div className={cn("flex min-h-0 flex-1 flex-col md:hidden")}>
        <Tabs defaultValue="assistant" className="flex min-h-0 flex-1 flex-col">
          <TabsList className="mx-4 mt-2 grid w-auto grid-cols-2">
            <TabsTrigger value="assistant">{labels.mobile.chat}</TabsTrigger>
            <TabsTrigger value="plan">{labels.mobile.preview}</TabsTrigger>
          </TabsList>
          <TabsContent value="assistant" className="mt-0 min-h-0 flex-1 data-[state=active]:flex data-[state=active]:flex-col">
            {renderAssistantPanel()}
          </TabsContent>
          <TabsContent value="plan" className="mt-0 min-h-0 flex-1 data-[state=active]:flex data-[state=active]:flex-col">
            {renderPlanPanel()}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );

  return (
    <div className="flex h-dvh flex-col">
      <FormCreationTopbar
        title={displayTitle}
        onTitleChange={handleTitleChange}
        status={session.status}
        labels={labels}
        authLabels={authLabels}
        user={user}
        canEditTitle={canEditTitle}
        isConfirming={isConfirming}
        isRetrying={isRetrying}
        onConfirm={plan ? handleConfirm : undefined}
        onRetry={handleRetry}
        googleEditUrl={session.googleEditUrl}
        formId={session.formId}
        canConfirm={Boolean(plan && plan.questions.length > 0)}
      />
      {workspaceBody}
    </div>
  );
}
