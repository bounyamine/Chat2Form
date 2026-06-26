import { FaqSection } from "@/components/marketing/faq_section";
import { FinalCtaSection } from "@/components/marketing/final_cta_section";
import { HeroSection } from "@/components/marketing/hero_section";
import { HowItWorksSection } from "@/components/marketing/how_it_works_section";
import { LandingFooter } from "@/components/marketing/landing_footer";
import { LandingHeader } from "@/components/marketing/landing_header";
import { PricingSection } from "@/components/marketing/pricing_section";
import { ProductSection } from "@/components/marketing/product_section";
import { getSession } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export default async function Home() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="flex min-h-full flex-col">
      <LandingHeader dictionary={dictionary} isAuthenticated={isAuthenticated} />
      <main className="flex-1">
        <HeroSection dictionary={dictionary} isAuthenticated={isAuthenticated} />
        <HowItWorksSection dictionary={dictionary} />
        <ProductSection
          dictionary={dictionary}
          isAuthenticated={isAuthenticated}
        />
        <PricingSection
          dictionary={dictionary}
          isAuthenticated={isAuthenticated}
        />
        <FaqSection dictionary={dictionary} />
        <FinalCtaSection
          dictionary={dictionary}
          isAuthenticated={isAuthenticated}
        />
      </main>
      <LandingFooter dictionary={dictionary} />
    </div>
  );
}
