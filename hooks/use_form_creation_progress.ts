"use client";

import { useRealtime } from "inngest/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { formCreationChannel } from "@/lib/inngest/channels/form_creation";
import type { FormCreationSession, JobProgress } from "@/lib/forms/types";

const POLL_MS = 1500;
const TOKEN_TTL_MS = 4 * 60 * 1000;
const STALE_JOB_MS = 2 * 60 * 1000;

type RealtimeToken = { key: string; apiBaseUrl?: string };

async function fetchRealtimeToken(sessionId: string): Promise<RealtimeToken> {
  const response = await fetch(`/api/forms/create/${sessionId}/realtime-token`);
  if (!response.ok) {
    throw new Error("REALTIME_TOKEN_FAILED");
  }
  return response.json() as Promise<RealtimeToken>;
}

export function useFormCreationProgress(
  sessionId: string,
  session: FormCreationSession,
  pollSession: () => Promise<void>,
) {
  const isJobActive =
    session.status === "planning" || session.status === "generating";

  const [liveProgress, setLiveProgress] = useState<JobProgress | null>(
    session.jobProgress,
  );
  const [isStale, setIsStale] = useState(false);

  const tokenCache = useRef<{ token: RealtimeToken; expiresAt: number } | null>(
    null,
  );

  useEffect(() => {
    setLiveProgress(session.jobProgress);
    setIsStale(false);
  }, [session.jobProgress, session.status]);

  useEffect(() => {
    if (!isJobActive || !session.jobProgress?.updatedAt) {
      setIsStale(false);
      return;
    }

    const updatedAt = new Date(session.jobProgress.updatedAt).getTime();
    const timer = setInterval(() => {
      setIsStale(Date.now() - updatedAt > STALE_JOB_MS);
    }, 5000);

    return () => clearInterval(timer);
  }, [isJobActive, session.jobProgress?.updatedAt]);

  const getToken = useCallback(async () => {
    const cached = tokenCache.current;
    if (cached && Date.now() < cached.expiresAt) {
      return cached.token;
    }

    const token = await fetchRealtimeToken(sessionId);
    tokenCache.current = { token, expiresAt: Date.now() + TOKEN_TTL_MS };
    return token;
  }, [sessionId]);

  const { messages } = useRealtime({
    channel: formCreationChannel({ sessionId }),
    topics: ["progress"],
    token: getToken,
    enabled: isJobActive,
    bufferInterval: 100,
    reconnectMinMs: 8000,
    reconnectMaxMs: 30000,
  });

  useEffect(() => {
    const latest = messages.byTopic.progress?.data as JobProgress | undefined;
    if (latest?.step) {
      setLiveProgress(latest);
      setIsStale(false);
    }
  }, [messages.byTopic.progress]);

  useEffect(() => {
    if (!isJobActive) return;

    void pollSession();

    const interval = setInterval(() => {
      void pollSession();
    }, POLL_MS);

    return () => clearInterval(interval);
  }, [isJobActive, pollSession]);

  const onJobStarted = useCallback(() => {
    tokenCache.current = null;
    setLiveProgress(null);
    setIsStale(false);
  }, []);

  return {
    liveProgress,
    isStale,
    onJobStarted,
  };
}
