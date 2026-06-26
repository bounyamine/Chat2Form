import Link from "next/link";

import { cn } from "@/lib/utils";

type SidebarOnboardingPillProps = {
  done: number;
  total: number;
  label: string;
  className?: string;
};

export function SidebarOnboardingPill({
  done,
  total,
  label,
  className,
}: SidebarOnboardingPillProps) {
  if (done >= total) return null;

  const percent = Math.round((done / total) * 100);

  return (
    <Link
      href="/app"
      className={cn(
        "mx-2 mb-2 block rounded-lg border border-brand/20 bg-brand-muted/50 px-3 py-2.5 transition-colors hover:bg-brand-muted group-data-[collapsible=icon]:hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-brand">{label}</span>
        <span className="text-xs font-semibold tabular-nums text-brand">
          {done}/{total}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-background/60">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </Link>
  );
}
