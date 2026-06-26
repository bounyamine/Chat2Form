import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/content_page";
import { MarketingPageLayout } from "@/components/marketing/marketing_page_layout";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { buildContentSections } from "@/lib/marketing/content_sections";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { terms } = getDictionary(locale);

  return {
    title: terms.metaTitle,
    description: terms.metaDescription,
  };
}

export default async function TermsPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { terms } = dictionary;

  return (
    <MarketingPageLayout dictionary={dictionary}>
      <ContentPage
        title={terms.title}
        subtitle={terms.subtitle}
        updated={terms.updated}
        sections={buildContentSections(terms, "section", 5)}
      />
    </MarketingPageLayout>
  );
}
