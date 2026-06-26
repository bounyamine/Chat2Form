import type { Metadata } from "next";

import { DraftsList } from "@/components/dashboard/drafts_list";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { getAppContext } from "@/lib/auth/app_context";
import { listDraftSessions } from "@/lib/forms/draft_queries";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.drafts.metaTitle,
    description: dictionary.dashboard.drafts.metaDescription,
  };
}

export default async function DraftsPage() {
  const { organization, locale } = await getAppContext();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.drafts;
  const drafts = await listDraftSessions(organization.id);

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />
      {drafts.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <DraftsList drafts={drafts} locale={locale} labels={labels} />
      )}
    </PageContainer>
  );
}
