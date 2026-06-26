import type { Metadata } from "next";

import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { TemplateGrid } from "@/components/dashboard/template_grid";
import { getAppContext } from "@/lib/auth/app_context";
import { getSidebarShellData } from "@/lib/dashboard/shell_data";
import { getFormTemplates } from "@/lib/forms/templates";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.templates.metaTitle,
    description: dictionary.dashboard.templates.metaDescription,
  };
}

export default async function TemplatesPage() {
  const { session, organization } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.templates;
  const { nav } = dictionary.dashboard;
  const templates = getFormTemplates(dictionary);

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
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />
      {templates.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <TemplateGrid
          templates={templates}
          planTier={shell.planTier}
          labels={labels}
          lockedStarterLabel={dictionary.dashboard.billing.viewPricing}
        />
      )}
    </PageContainer>
  );
}
