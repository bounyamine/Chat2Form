import type { Metadata } from "next";
import Link from "next/link";

import { PlanGateCard } from "@/components/dashboard/plan_gate_card";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { Button } from "@/components/ui/button";
import { getAppContext } from "@/lib/auth/app_context";
import { getSidebarShellData } from "@/lib/dashboard/shell_data";
import { listFormsForOrganization } from "@/lib/forms/queries";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.insights.metaTitle,
    description: dictionary.dashboard.insights.metaDescription,
  };
}

export default async function InsightsPage() {
  const { session, organization } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.insights;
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

  const forms = await listFormsForOrganization(organization.id);
  const publishedCount = forms.filter((f) => f.status === "published").length;
  const isPro = shell.planTier === "pro" || shell.planTier === "business";

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />

      {!isPro ? (
        <PlanGateCard
          title={labels.proTitle}
          description={labels.proDescription}
          cta={labels.proCta}
          href="/app/settings/billing"
        />
      ) : publishedCount === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">
            {labels.subtitle}
          </p>
          <Button
            className="mt-4"
            nativeButton={false}
            render={<Link href="/app/analytics" />}
          >
            {dictionary.dashboard.analytics.title}
          </Button>
        </div>
      )}
    </PageContainer>
  );
}
