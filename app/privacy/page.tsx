import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/content_page";
import { MarketingPageLayout } from "@/components/marketing/marketing_page_layout";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { buildContentSections } from "@/lib/marketing/content_sections";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { privacy } = getDictionary(locale);

  return {
    title: privacy.metaTitle,
    description: privacy.metaDescription,
  };
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { privacy } = dictionary;

  return (
    <MarketingPageLayout dictionary={dictionary}>
      <ContentPage
        title={privacy.title}
        subtitle={privacy.subtitle}
        updated={privacy.updated}
        sections={buildContentSections(privacy, "section", 5)}
      />
    </MarketingPageLayout>
  );
}
