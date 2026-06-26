"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarUpgradeCardProps = {
  title: string;
  description: string;
  cta: string;
  className?: string;
};

export function SidebarUpgradeCard({
  title,
  description,
  cta,
  className,
}: SidebarUpgradeCardProps) {
  return (
    <div
      className={cn(
        "mx-2 mb-2 overflow-hidden rounded-xl bg-foreground p-4 text-background group-data-[collapsible=icon]:hidden",
        className,
      )}
    >
      <p className="text-sm font-semibold leading-snug">{title}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-background/70">
        {description}
      </p>
      <Button
        size="sm"
        variant="secondary"
        className="mt-4 h-8 w-full bg-background text-foreground hover:bg-background/90"
        nativeButton={false}
        render={<Link href="/app/settings/billing" />}
      >
        {cta}
      </Button>
    </div>
  );
}
