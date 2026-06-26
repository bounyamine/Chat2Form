"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  BarChart3,
  BookOpen,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Link2,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

import { SidebarOrganizationSwitcher } from "@/components/auth/sidebar_organization_switcher";
import { SidebarCreateButton } from "@/components/dashboard/sidebar_create_button";
import { SidebarNavBadge } from "@/components/dashboard/sidebar_nav_badge";
import { SidebarUserNav } from "@/components/dashboard/sidebar_user_nav";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { SidebarShellData } from "@/lib/dashboard/shell_data";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type AppSidebarProps = {
  dictionary: Dictionary;
  shell: SidebarShellData;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  organizations: Array<{ id: string; name: string; logo?: string | null }>;
  activeOrganizationId?: string | null;
};

type NavItem = {
  key: keyof Dictionary["dashboard"]["nav"];
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: "pro" | "business" | "count";
  isCreate?: boolean;
};

const createNavItems: NavItem[] = [
  {
    key: "templates",
    href: "/app/templates",
    icon: LayoutTemplate,
    exact: false,
  },
  {
    key: "drafts",
    href: "/app/drafts",
    icon: FolderOpen,
    exact: false,
    badge: "count",
  },
];

const workspaceNavItems: NavItem[] = [
  { key: "home", href: "/app", icon: LayoutDashboard, exact: true },
  { key: "forms", href: "/app/forms", icon: FileText, exact: false },
  {
    key: "analytics",
    href: "/app/analytics",
    icon: BarChart3,
    exact: false,
  },
  {
    key: "insights",
    href: "/app/insights",
    icon: Sparkles,
    exact: false,
    badge: "pro",
  },
  {
    key: "library",
    href: "/app/library",
    icon: BookOpen,
    exact: false,
    badge: "business",
  },
];

const settingsNavItems: NavItem[] = [
  {
    key: "settings",
    href: "/app/settings/organization",
    icon: Users,
    exact: false,
  },
  {
    key: "billing",
    href: "/app/settings/billing",
    icon: CreditCard,
    exact: false,
  },
  {
    key: "integrations",
    href: "/app/settings/integrations",
    icon: Link2,
    exact: false,
  },
];

const navButtonClassName =
  "h-10 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center data-active:bg-brand-muted data-active:text-brand data-active:font-medium";

export function AppSidebar({
  dictionary,
  shell,
  user,
  organizations,
  activeOrganizationId,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { setOpenMobile, state } = useSidebar();
  const collapsed = state === "collapsed";
  const { nav } = dictionary.dashboard;
  const { app: authApp, onboarding } = dictionary.auth;

  const allNavItems: NavItem[] = [
    ...createNavItems,
    ...workspaceNavItems,
    ...settingsNavItems,
  ];

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    if (href === "/app/forms") {
      return pathname === href || pathname.startsWith(`${href}/`);
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function badgeLabel(item: NavItem) {
    if (item.badge === "pro") return nav.badgePro;
    if (item.badge === "business") return nav.badgeBusiness;
    if (item.badge === "count" && shell.draftCount > 0) {
      return String(shell.draftCount);
    }
    return undefined;
  }

  function renderNavItem(item: NavItem) {
    const label = nav[item.key] as string;
    const badge = badgeLabel(item);

    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton
          isActive={isActive(item.href, item.exact ?? false)}
          tooltip={label}
          render={<Link href={item.href} />}
          className={navButtonClassName}
        >
          <item.icon className="size-[1.125rem] shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">{label}</span>
          {badge && item.badge ? (
            <SidebarNavBadge label={badge} variant={item.badge} />
          ) : null}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  function renderNavGroups() {
    if (collapsed) {
      return (
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarCreateButton label={nav.newForm} />
          </SidebarMenuItem>
          {allNavItems.map(renderNavItem)}
        </SidebarMenu>
      );
    }

    return (
      <>
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="px-3 text-xs">
            {nav.createGroup}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarCreateButton label={nav.newForm} />
              </SidebarMenuItem>
              {createNavItems.map(renderNavItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-2 p-0">
          <SidebarGroupLabel className="px-3 text-xs">
            {nav.workspace}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {workspaceNavItems.map(renderNavItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-2 p-0">
          <SidebarGroupLabel className="px-3 text-xs">
            {nav.settingsGroup}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {settingsNavItems.map(renderNavItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </>
    );
  }

  return (
    <Sidebar
      collapsible="icon"
      variant="inset"
      className="[&_[data-sidebar=sidebar]]:rounded-xl [&_[data-sidebar=sidebar]]:border [&_[data-sidebar=sidebar]]:border-sidebar-border [&_[data-sidebar=sidebar]]:shadow-sm"
    >
      <SidebarHeader className="border-b border-sidebar-border p-2 group-data-[collapsible=icon]:border-b-0 group-data-[collapsible=icon]:pb-1">
        <SidebarOrganizationSwitcher
          organizations={organizations}
          activeOrganizationId={activeOrganizationId}
          planLabel={shell.planLabel}
          googleNeedsAttention={
            shell.googleConnected && !shell.googleFullyConnected
          }
          labels={{
            workspace: nav.workspace,
            organizations: authApp.organizations,
            createOrganization: authApp.createOrganization,
          }}
          createFormLabels={{
            title: onboarding.title,
            description: onboarding.subtitle,
            name: onboarding.nameLabel,
            slug: onboarding.slugLabel,
            submit: onboarding.submit,
            error: onboarding.error,
          }}
        />
      </SidebarHeader>

      <SidebarContent
        className={
          collapsed
            ? "flex-none gap-0 overflow-visible px-2 py-2"
            : "min-h-0 flex-1 px-2 py-3"
        }
      >
        {renderNavGroups()}
      </SidebarContent>

      <SidebarFooter className="mt-auto shrink-0 border-t border-sidebar-border p-2 group-data-[collapsible=icon]:border-t-0 group-data-[collapsible=icon]:pt-0">
        {!collapsed && shell.showUpgrade ? (
          <Link
            href="/app/settings/billing"
            className="mx-2 mb-2 block rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
          >
            {nav.upgrade.title} →
          </Link>
        ) : null}
        <SidebarUserNav
          user={user}
          labels={{
            settings: authApp.organizationSettings,
            signOut: authApp.signOut,
            account: authApp.account,
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
