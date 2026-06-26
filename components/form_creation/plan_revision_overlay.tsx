"use client";

import { Loader2 } from "lucide-react";

type PlanRevisionOverlayProps = {
  label: string;
};

export function PlanRevisionOverlay({ label }: PlanRevisionOverlayProps) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-background/85 px-6 backdrop-blur-[2px]">
      <Loader2 className="size-8 animate-spin text-foreground/70" />
      <p className="text-center text-sm font-medium text-foreground">{label}</p>
    </div>
  );
}
