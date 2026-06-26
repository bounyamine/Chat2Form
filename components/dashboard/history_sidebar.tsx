"use client";

import { Clock3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type HistorySidebarProps = {
  title: string;
  description: string;
  viewAll: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

function HistorySidebarPanel({
  title,
  description,
  viewAll,
  children,
}: HistorySidebarProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
              <Clock3 className="size-4 text-muted-foreground" aria-hidden />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end border-t border-border pt-4">
          {viewAll}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">{children}</div>
    </div>
  );
}

export function HistorySidebar({
  title,
  description,
  viewAll,
  children,
  className,
}: HistorySidebarProps) {
  return (
    <>
      <aside
        className={cn(
          "hidden h-full w-80 shrink-0 flex-col border-l border-border bg-background lg:flex xl:w-96",
          className,
        )}
      >
        <HistorySidebarPanel
          title={title}
          description={description}
          viewAll={viewAll}
        >
          {children}
        </HistorySidebarPanel>
      </aside>

      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="default"
                className="fixed right-4 bottom-5 z-30 h-11 gap-2 rounded-full px-4 shadow-lg sm:right-6"
              />
            }
          >
            <Clock3 className="size-4" aria-hidden />
            {/* <span>{title}</span>  */}
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[min(24rem,92vw)] gap-0 border-l p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>{description}</SheetDescription>
            </SheetHeader>
            <HistorySidebarPanel
              title={title}
              description={description}
              viewAll={viewAll}
            >
              {children}
            </HistorySidebarPanel>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
