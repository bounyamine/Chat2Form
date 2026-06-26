"use client";

import { PanelRight } from "lucide-react";

import {
  LiveActivityFeed,
  WeeklyResponsesMiniChart,
} from "@/components/dashboard/dashboard_insights";
import {
  RecentForms,
  RecentFormsViewAllLink,
} from "@/components/dashboard/recent_forms";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type {
  AnalyticsPoint,
  FormStatus,
  FormView,
  ResponseActivityItem,
} from "@/lib/forms/form_view";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type DashboardRightSidebarProps = {
  activityItems: ResponseActivityItem[];
  weeklyData: AnalyticsPoint[];
  weeklyTrend?: string;
  forms: FormView[];
  locale: Locale;
  labels: {
    panelTitle: string;
    liveActivity: string;
    respondedTo: string;
    weeklyResponses: string;
    emptyActivity: string;
    weekDays: readonly string[];
    recentForms: {
      title: string;
      description: string;
      viewAll: string;
      responses: string;
      fields: string;
      empty: string;
      status: Record<FormStatus, string>;
    };
  };
  className?: string;
};

function SidebarPanel({
  activityItems,
  weeklyData,
  weeklyTrend,
  forms,
  locale,
  labels,
}: Omit<DashboardRightSidebarProps, "className">) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-y-auto px-5 py-5">
      <LiveActivityFeed
        items={activityItems}
        title={labels.liveActivity}
        respondedTo={labels.respondedTo}
        emptyLabel={labels.emptyActivity}
      />

      <WeeklyResponsesMiniChart
        data={weeklyData}
        title={labels.weeklyResponses}
        trend={weeklyTrend}
        labels={{ days: labels.weekDays }}
      />

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight">
            {labels.recentForms.title}
          </h2>
          <RecentFormsViewAllLink label={labels.recentForms.viewAll} />
        </div>
        <RecentForms
          variant="sidebar"
          forms={forms}
          locale={locale}
          labels={labels.recentForms}
        />
      </section>
    </div>
  );
}

export function DashboardRightSidebar({
  activityItems,
  weeklyData,
  weeklyTrend,
  forms,
  locale,
  labels,
  className,
}: DashboardRightSidebarProps) {
  return (
    <>
      <aside
        className={cn(
          "hidden h-full w-80 shrink-0 flex-col border-l border-border bg-background xl:flex xl:w-[22rem]",
          className,
        )}
      >
        <SidebarPanel
          activityItems={activityItems}
          weeklyData={weeklyData}
          weeklyTrend={weeklyTrend}
          forms={forms}
          locale={locale}
          labels={labels}
        />
      </aside>

      <div className="xl:hidden">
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
            <PanelRight className="size-4" aria-hidden />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[min(24rem,92vw)] gap-0 border-l p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{labels.panelTitle}</SheetTitle>
              <SheetDescription>{labels.recentForms.description}</SheetDescription>
            </SheetHeader>
            <SidebarPanel
              activityItems={activityItems}
              weeklyData={weeklyData}
              weeklyTrend={weeklyTrend}
              forms={forms}
              locale={locale}
              labels={labels}
            />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
