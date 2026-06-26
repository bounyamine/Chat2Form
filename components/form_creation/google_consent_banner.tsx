"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth_client";
import { GOOGLE_FORMS_SCOPES } from "@/lib/google/scopes";

type GoogleConsentBannerProps = {
  title: string;
  description: string;
  ctaLabel: string;
  returnUrl: string;
};

export function GoogleConsentBanner({
  title,
  description,
  ctaLabel,
  returnUrl,
}: GoogleConsentBannerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConsent() {
    setIsLoading(true);
    setError(null);

    try {
      await authClient.linkSocial({
        provider: "google",
        callbackURL: returnUrl,
        scopes: [...GOOGLE_FORMS_SCOPES],
      });
    } catch {
      setError("CONNECT_FAILED");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-google/30 bg-google/5 p-4">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <Button
        type="button"
        size="sm"
        className="mt-3"
        onClick={handleConsent}
        disabled={isLoading}
      >
        {isLoading ? "…" : ctaLabel}
        <ExternalLink className="size-3.5" aria-hidden />
      </Button>
      {error && (
        <p className="mt-2 text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
