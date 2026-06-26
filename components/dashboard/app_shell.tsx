"use client";

import { usePathname } from "next/navigation";

import { AppSidebar } from "@/components/dashboard/app_sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard_topbar";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { SidebarShellData } from "@/lib/dashboard/shell_data";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type AppShellProps = {
  dictionary: Dictionary;
  shell: SidebarShellData;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  organizations: Array<{ id: string; name: string; logo?: string | null }>;
  activeOrganizationId?: string | null;
  children: React.ReactNode;
};

export function AppShell({
  dictionary,
  shell,
  user,
  organizations,
  activeOrganizationId,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const isFormCreation = pathname.startsWith("/app/create/");

  if (isFormCreation) {
    return (
      <TooltipProvider delay={0}>
        <div className="flex min-h-svh flex-col bg-background">{children}</div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delay={0}>
      <SidebarProvider
        className="bg-muted/40"
        style={
          {
            "--sidebar-width": "19.5rem",
            "--sidebar-width-icon": "4rem",
          } as React.CSSProperties
        }
      >
        <AppSidebar
          dictionary={dictionary}
          shell={shell}
          user={user}
          organizations={organizations}
          activeOrganizationId={activeOrganizationId}
        />
        <SidebarInset className="min-h-svh bg-background">
          <DashboardTopbar dictionary={dictionary} user={user} />

          <div className="flex flex-1 flex-col px-4 py-5 sm:px-6 sm:py-6 md:px-8 md:py-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
