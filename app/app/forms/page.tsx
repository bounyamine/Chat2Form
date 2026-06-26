import type { Metadata } from "next";

import { FormsTable } from "@/components/dashboard/forms_table";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { getAppContext } from "@/lib/auth/app_context";
import { aggregateResponseCounts } from "@/lib/dashboard/response_stats";
import { enrichFormsWithResponseCounts } from "@/lib/forms/map_to_view";
import { listFormsForOrganization } from "@/lib/forms/queries";
import { fetchOrganizationResponseStats } from "@/lib/google/forms/responses";
import { getGoogleClients, userHasFormsAccess } from "@/lib/google/tokens";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.dashboard.forms.metaTitle,
    description: dictionary.dashboard.forms.metaDescription,
  };
}

export default async function FormsPage() {
  const { organization, session, locale } = await getAppContext();
  const dictionary = getDictionary(locale);
  const { forms: labels } = dictionary.dashboard;

  const dbForms = await listFormsForOrganization(organization.id);
  let responseCounts = new Map<string, number>();

  const publishedForms = dbForms.filter((form) => form.status === "published");
  const hasAccess = await userHasFormsAccess(session.user.id);

  if (hasAccess && publishedForms.length > 0) {
    try {
      const { forms: formsClient } = await getGoogleClients(session.user.id);
      const stats = await fetchOrganizationResponseStats(
        formsClient,
        publishedForms.map((form) => form.googleFormId),
      );
      responseCounts = aggregateResponseCounts(stats);
    } catch {
      responseCounts = new Map();
    }
  }

  const forms = enrichFormsWithResponseCounts(dbForms, responseCounts);

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />
      <FormsTable forms={forms} locale={locale} labels={labels} />
    </PageContainer>
  );
}
