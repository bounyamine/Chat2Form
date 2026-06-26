import type { Metadata } from "next";

import { PlanGateCard } from "@/components/dashboard/plan_gate_card";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { getAppContext } from "@/lib/auth/app_context";
import { getSidebarShellData } from "@/lib/dashboard/shell_data";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.library.metaTitle,
    description: dictionary.dashboard.library.metaDescription,
  };
}

export default async function LibraryPage() {
  const { session, organization } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.library;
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

  const isBusiness = shell.planTier === "business";

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />

      {!isBusiness ? (
        <PlanGateCard
          title={labels.businessTitle}
          description={labels.businessDescription}
          cta={labels.businessCta}
          href="/contact"
        />
      ) : (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      )}
    </PageContainer>
  );
}
