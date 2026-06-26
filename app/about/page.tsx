import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/content_page";
import { MarketingPageLayout } from "@/components/marketing/marketing_page_layout";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { buildContentSections } from "@/lib/marketing/content_sections";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { about } = getDictionary(locale);

  return {
    title: about.metaTitle,
    description: about.metaDescription,
  };
}

export default async function AboutPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { about } = dictionary;

  return (
    <MarketingPageLayout dictionary={dictionary}>
      <ContentPage
        title={about.title}
        subtitle={about.subtitle}
        sections={buildContentSections(about, "section", 3)}
      />
    </MarketingPageLayout>
  );
}
