import type { Metadata } from "next";

import { GoogleConsentBanner } from "@/components/form_creation/google_consent_banner";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAppContext } from "@/lib/auth/app_context";
import { getSidebarShellData } from "@/lib/dashboard/shell_data";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.integrations.metaTitle,
    description: dictionary.dashboard.integrations.metaDescription,
  };
}

export default async function IntegrationsPage() {
  const { session, organization } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.integrations;
  const { nav } = dictionary.dashboard;

  const shell = await getSidebarShellData({
    organizationId: organization.id,
    userId: session.user.id,
    emailVerified: session.user.emailVerified,
    locale,
    planLabels: {
      free: nav.planFree,
      starter: nav.planStarter,
      pro: nav.planPro,
      business: nav.planBusiness,
    },
    quotaResetTemplate: dictionary.dashboard.home.stats.quotaReset,
    organizationMetadata: organization.metadata,
  });

  const googleStatus = !shell.googleConnected
    ? labels.disconnected
    : shell.googleFullyConnected
      ? labels.connected
      : labels.partial;

  const isPro = shell.planTier === "pro" || shell.planTier === "business";

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>{labels.googleTitle}</CardTitle>
              <Badge
                variant={
                  shell.googleFullyConnected ? "secondary" : "outline"
                }
              >
                {googleStatus}
              </Badge>
            </div>
            <CardDescription>{labels.googleDescription}</CardDescription>
          </CardHeader>
          {!shell.googleFullyConnected ? (
            <CardContent>
              <GoogleConsentBanner
                title={dictionary.dashboard.formCreation.consent.title}
                description={
                  dictionary.dashboard.formCreation.consent.description
                }
                ctaLabel={dictionary.dashboard.formCreation.consent.cta}
                returnUrl="/app/settings/integrations"
              />
            </CardContent>
          ) : null}
        </Card>

        <Card className={!isPro ? "opacity-80" : undefined}>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>{labels.sheetsTitle}</CardTitle>
              <Badge variant="secondary">{labels.sheetsPro}</Badge>
            </div>
            <CardDescription>{labels.sheetsDescription}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </PageContainer>
  );
}
