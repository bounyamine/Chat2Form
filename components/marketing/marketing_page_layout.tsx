import { LandingFooter } from "@/components/marketing/landing_footer";
import { LandingHeader } from "@/components/marketing/landing_header";
import { getSession } from "@/lib/auth/session";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type MarketingPageLayoutProps = {
  dictionary: Dictionary;
  children: React.ReactNode;
};

export async function MarketingPageLayout({
  dictionary,
  children,
}: MarketingPageLayoutProps) {
  const session = await getSession();

  return (
    <div className="flex min-h-full flex-col">
      <LandingHeader
        dictionary={dictionary}
        isAuthenticated={Boolean(session)}
      />
      <main className="flex-1">{children}</main>
      <LandingFooter dictionary={dictionary} />
    </div>
  );
}
