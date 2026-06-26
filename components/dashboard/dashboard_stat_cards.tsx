import {
  CheckCircle2,
  FileText,
  Sparkles,
  Zap,
} from "lucide-react";

import type { DashboardStatCardsData } from "@/lib/dashboard/home_data";

type DashboardStatCardsProps = {
  data: DashboardStatCardsData;
  labels: {
    responsesThisMonth: string;
    completionRate: string;
    activeForms: string;
    aiQuota: string;
    draftNote: string;
    unlimited: string;
  };
};

function StatCard({
  label,
  value,
  trend,
  icon: Icon,
}: {
  label: string;
  value: string;
  trend?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
            {value}
          </p>
          {trend ? (
            <p className="mt-1 text-xs font-medium text-google">{trend}</p>
          ) : null}
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4 text-muted-foreground" aria-hidden />
        </div>
      </div>
    </div>
  );
}

export function DashboardStatCards({ data, labels }: DashboardStatCardsProps) {
  const quotaPercent =
    data.quotaLimit && data.quotaLimit > 0
      ? Math.min(100, Math.round((data.quotaUsed / data.quotaLimit) * 100))
      : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={labels.responsesThisMonth}
        value={String(data.responsesThisMonth)}
        trend={data.responsesTrend}
        icon={Zap}
      />

      <StatCard
        label={labels.completionRate}
        value={`${data.completionRate}%`}
        trend={data.completionTrend}
        icon={CheckCircle2}
      />

      <StatCard
        label={labels.activeForms}
        value={String(data.activeForms)}
        icon={FileText}
        trend={
          data.draftForms > 0
            ? `+${data.draftForms} ${labels.draftNote}`
            : undefined
        }
      />

      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">
              {labels.aiQuota}{" "}
              <span className="text-foreground/70">({data.planLabel})</span>
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
              {data.quotaLimit
                ? `${data.quotaUsed}/${data.quotaLimit}`
                : labels.unlimited}
            </p>
            {data.quotaLimit ? (
              <>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{ width: `${quotaPercent}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {data.quotaResetLabel}
                </p>
              </>
            ) : null}
          </div>
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Sparkles className="size-4 text-muted-foreground" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
