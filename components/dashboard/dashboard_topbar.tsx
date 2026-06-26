"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { BreadcrumbNav } from "@/components/dashboard/breadcrumb_nav";
import { TopbarUserMenu } from "@/components/dashboard/topbar_user_menu";
import { LanguageSwitcher } from "@/components/locale/language_switcher";
import { ThemeToggle } from "@/components/theme/theme_toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type DashboardTopbarProps = {
  dictionary: Dictionary;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
};

export function DashboardTopbar({ dictionary, user }: DashboardTopbarProps) {
  const { shell } = dictionary.dashboard;
  const { app: authApp } = dictionary.auth;

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-sm sm:gap-3 sm:px-4 md:h-16 md:px-6">
      <SidebarTrigger className="-ml-1 size-9 shrink-0" />
      <Separator orientation="vertical" className="hidden h-5 md:block" />

      <div className="min-w-0 flex-1">
        <BreadcrumbNav dictionary={dictionary} />
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        

        <LanguageSwitcher />
        <ThemeToggle />

        <Button
          size="sm"
          className="h-9 gap-1.5"
          nativeButton={false}
          render={<Link href="/app#create-form" />}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">{shell.newForm}</span>
        </Button>
        <TopbarUserMenu
          user={user}
          labels={{
            settings: authApp.organizationSettings,
            signOut: authApp.signOut,
            account: authApp.account,
            notifications: shell.notifications,
          }}
        />
      </div>
    </header>
  );
}
