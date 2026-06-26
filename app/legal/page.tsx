import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/content_page";
import { MarketingPageLayout } from "@/components/marketing/marketing_page_layout";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { buildContentSections } from "@/lib/marketing/content_sections";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { legal } = getDictionary(locale);

  return {
    title: legal.metaTitle,
    description: legal.metaDescription,
  };
}

export default async function LegalPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { legal } = dictionary;

  return (
    <MarketingPageLayout dictionary={dictionary}>
      <ContentPage
        title={legal.title}
        subtitle={legal.subtitle}
        updated={legal.updated}
        sections={buildContentSections(legal, "section", 4)}
      />
    </MarketingPageLayout>
  );
}
