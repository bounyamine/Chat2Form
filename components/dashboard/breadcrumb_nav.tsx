"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type BreadcrumbNavProps = {
  dictionary: Dictionary;
};

type Crumb = {
  label: string;
  href?: string;
};

function getSectionLabel(
  pathname: string,
  nav: Dictionary["dashboard"]["nav"],
  dashboard: Dictionary["dashboard"],
): Crumb[] {
  const routes: Array<{ prefix: string; label: string }> = [
    { prefix: "/app/templates", label: nav.templates },
    { prefix: "/app/drafts", label: nav.drafts },
    { prefix: "/app/forms", label: nav.forms },
    { prefix: "/app/analytics", label: nav.analytics },
    { prefix: "/app/insights", label: nav.insights },
    { prefix: "/app/library", label: nav.library },
    { prefix: "/app/settings/billing", label: nav.billing },
    { prefix: "/app/settings/integrations", label: nav.integrations },
    { prefix: "/app/settings/organization", label: nav.settings },
    { prefix: "/app/settings", label: nav.settings },
    { prefix: "/app/create", label: dashboard.forms.detail.overview },
  ];

  for (const route of routes) {
    if (pathname === route.prefix || pathname.startsWith(`${route.prefix}/`)) {
      return [{ label: nav.home, href: "/app" }, { label: route.label }];
    }
  }

  return [{ label: nav.home, href: "/app" }];
}

function getCrumbs(
  pathname: string,
  nav: Dictionary["dashboard"]["nav"],
  dashboard: Dictionary["dashboard"],
): Crumb[] {
  if (pathname === "/app") {
    return [{ label: nav.home }];
  }

  const formDetailMatch = pathname.match(/^\/app\/forms\/([^/]+)$/);
  if (formDetailMatch) {
    return [
      { label: nav.home, href: "/app" },
      { label: nav.forms, href: "/app/forms" },
      { label: dashboard.forms.detail.overview },
    ];
  }

  return getSectionLabel(pathname, nav, dashboard);
}

export function BreadcrumbNav({ dictionary }: BreadcrumbNavProps) {
  const pathname = usePathname();
  const crumbs = getCrumbs(
    pathname,
    dictionary.dashboard.nav,
    dictionary.dashboard,
  );

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast || !crumb.href ? (
                  <BreadcrumbPage className="truncate">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={crumb.href} />}>
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
