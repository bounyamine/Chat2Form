"use client";

import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FormTemplate } from "@/lib/forms/templates";
import { canUseTemplate } from "@/lib/forms/templates";
import { navigateToFormCreation } from "@/lib/forms/navigate_to_creation";
import { startFormFromPrompt } from "@/lib/marketing/start_form_from_prompt";
import type { PlanTier } from "@/lib/dashboard/queries";

type TemplateGridProps = {
  templates: FormTemplate[];
  planTier: PlanTier;
  labels: {
    useTemplate: string;
    starterOnly: string;
  };
  lockedStarterLabel: string;
};

export function TemplateGrid({
  templates,
  planTier,
  labels,
  lockedStarterLabel,
}: TemplateGridProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function startFromTemplate(template: FormTemplate) {
    const locked = !canUseTemplate(template, planTier);
    if (locked) {
      router.push("/app/settings/billing");
      return;
    }

    setLoadingId(template.id);
    let navigating = false;

    try {
      const result = await startFormFromPrompt(template.prompt);
      if (result.ok) {
        navigating = true;
        navigateToFormCreation(result.id);
      }
    } finally {
      if (!navigating) {
        setLoadingId(null);
      }
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => {
        const locked = !canUseTemplate(template, planTier);

        return (
          <article
            key={template.id}
            className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold leading-snug">
                {template.title}
              </h3>
              {template.plan === "starter" ? (
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {labels.starterOnly}
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {template.category}
            </p>
            <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
              {template.prompt}
            </p>
            <Button
              type="button"
              size="sm"
              variant={locked ? "outline" : "default"}
              className="mt-4 w-full"
              disabled={loadingId === template.id}
              onClick={() => void startFromTemplate(template)}
            >
              {loadingId === template.id
                ? "…"
                : locked
                  ? lockedStarterLabel
                  : labels.useTemplate}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Button>
          </article>
        );
      })}
    </div>
  );
}
