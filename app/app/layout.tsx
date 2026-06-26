import { redirect } from "next/navigation";

import { AppShell } from "@/components/dashboard/app_shell";
import {
  getActiveOrganization,
  listUserOrganizations,
} from "@/lib/auth/organization";
import { requireSession } from "@/lib/auth/session";
import {
  getSidebarShellData,
} from "@/lib/dashboard/shell_data";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { getRequestPathname } from "@/lib/request_pathname";
import { TooltipProvider } from "@/components/ui/tooltip";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = await getRequestPathname();
  const isFormCreation = pathname.startsWith("/app/create/");

  const session = await requireSession("/app");
  const organizations = await listUserOrganizations();

  if (organizations.length === 0) {
    redirect("/onboarding/organization");
  }

  const organization = await getActiveOrganization();
  if (!organization) {
    redirect("/onboarding/organization");
  }

  if (isFormCreation) {
    return (
      <TooltipProvider delay={0}>
        <div className="flex min-h-svh flex-col bg-background">{children}</div>
      </TooltipProvider>
    );
  }

  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { nav } = dictionary.dashboard;

  const shell = await getSidebarShellData({
    organizationId: organization.id,
    userId: session.user.id,
    emailVerified: session.user.emailVerified,
    locale,
    planLabels: {
      free: nav.planFree,
      starter: nav.planStarter,
      pro: nav.planPro,
      business: nav.planBusiness,
    },
    quotaResetTemplate: dictionary.dashboard.home.stats.quotaReset,
    organizationMetadata: organization.metadata,
  });

  return (
    <AppShell
      dictionary={dictionary}
      shell={shell}
      user={session.user}
      organizations={organizations.map((org) => ({
        id: org.id,
        name: org.name,
        logo: org.logo ?? null,
      }))}
      activeOrganizationId={
        organization.id ?? session.session.activeOrganizationId
      }
    >
      {children}
    </AppShell>
  );
}
