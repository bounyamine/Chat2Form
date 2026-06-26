import Link from "next/link";

import { cn } from "@/lib/utils";

type SidebarQuotaWidgetProps = {
  used: number;
  limit: number | null;
  resetLabel: string;
  unlimitedLabel: string;
  quotaLabel: string;
  className?: string;
};

export function SidebarQuotaWidget({
  used,
  limit,
  resetLabel,
  unlimitedLabel,
  quotaLabel,
  className,
}: SidebarQuotaWidgetProps) {
  const percent =
    limit && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <Link
      href="/app/settings/billing"
      className={cn(
        "mx-2 mb-2 block rounded-lg border border-border bg-muted/40 p-3 transition-colors hover:bg-muted/70 group-data-[collapsible=icon]:hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-muted-foreground">{quotaLabel}</span>
        <span className="tabular-nums font-semibold text-foreground">
          {limit ? `${used}/${limit}` : unlimitedLabel}
        </span>
      </div>
      {limit ? (
        <>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">{resetLabel}</p>
        </>
      ) : null}
    </Link>
  );
}
