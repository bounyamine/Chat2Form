import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAppContext } from "@/lib/auth/app_context";
import { PLAN_FORM_LIMITS } from "@/lib/dashboard/queries";
import { getSidebarShellData } from "@/lib/dashboard/shell_data";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.dashboard.billing.metaTitle,
    description: dictionary.dashboard.billing.metaDescription,
  };
}

export default async function BillingPage() {
  const { session, organization } = await getAppContext();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const labels = dictionary.dashboard.billing;
  const pricing = dictionary.pricing;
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

  const limit = PLAN_FORM_LIMITS[shell.planTier];
  const features =
    shell.planTier === "free"
      ? [
          pricing.freeFeature1,
          pricing.freeFeature2,
          pricing.freeFeature3,
          pricing.freeFeature4,
        ]
      : shell.planTier === "starter"
        ? [
            pricing.starterFeature1,
            pricing.starterFeature2,
            pricing.starterFeature3,
            pricing.starterFeature4,
          ]
        : shell.planTier === "pro"
          ? [
              pricing.proFeature1,
              pricing.proFeature2,
              pricing.proFeature3,
              pricing.proFeature4,
            ]
          : [
              pricing.businessFeature1,
              pricing.businessFeature2,
              pricing.businessFeature3,
              pricing.businessFeature4,
            ];

  return (
    <PageContainer>
      <PageHeader title={labels.title} description={labels.subtitle} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>{labels.currentPlan}</CardDescription>
            <CardTitle className="text-2xl">{shell.planLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {labels.quotaTitle}:{" "}
              <span className="font-semibold text-foreground">
                {limit
                  ? `${shell.quotaUsed}/${limit}`
                  : labels.unlimited}
              </span>
            </p>
            {limit ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {shell.quotaResetLabel}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{labels.upgradeTitle}</CardTitle>
            <CardDescription>{labels.upgradeDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link href="/#pricing" />}>
              {labels.viewPricing}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{labels.featuresTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
