import type { Metadata } from "next";
import { ContactPageContent } from "@/components/marketing/contact_page_content";
import { MarketingPageLayout } from "@/components/marketing/marketing_page_layout";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { contact } = getDictionary(locale);

  return {
    title: contact.metaTitle,
    description: contact.metaDescription,
  };
}

export default async function ContactPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return (
    <MarketingPageLayout dictionary={dictionary}>
      <ContactPageContent contact={dictionary.contact} />
    </MarketingPageLayout>
  );
}
