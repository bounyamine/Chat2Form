import type { Metadata } from "next";

import { AnalyticsCharts } from "@/components/dashboard/analytics_charts";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { getAppContext } from "@/lib/auth/app_context";
import { buildWeeklyResponseAnalytics } from "@/lib/dashboard/response_stats";
import { listFormsForOrganization } from "@/lib/forms/queries";
import { fetchOrganizationResponseStats } from "@/lib/google/forms/responses";
import { getGoogleClients, userHasFormsAccess } from "@/lib/google/tokens";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.dashboard.analytics.metaTitle,
    description: dictionary.dashboard.analytics.metaDescription,
  };
}

export default async function AnalyticsPage() {
  const { organization, session, locale } = await getAppContext();
  const dictionary = getDictionary(locale);
  const { analytics: labels } = dictionary.dashboard;

  const forms = await listFormsForOrganization(organization.id);
  const publishedForms = forms.filter((form) => form.status === "published");

  let data = buildWeeklyResponseAnalytics([], locale);

  const hasAccess = await userHasFormsAccess(session.user.id);
  if (hasAccess && publishedForms.length > 0) {
    try {
      const { forms: formsClient } = await getGoogleClients(session.user.id);
      const stats = await fetchOrganizationResponseStats(
        formsClient,
        publishedForms.map((form) => form.googleFormId),
      );
      data = buildWeeklyResponseAnalytics(stats, locale);
    } catch {
      data = buildWeeklyResponseAnalytics([], locale);
    }
  }

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />
      <AnalyticsCharts data={data} labels={labels} />
    </PageContainer>
  );
}
