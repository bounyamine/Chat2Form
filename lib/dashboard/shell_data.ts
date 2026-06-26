import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";

import {
  getDashboardFormStats,
  getOnboardingState,
  getQuotaResetDate,
  PLAN_FORM_LIMITS,
  type PlanTier,
} from "@/lib/dashboard/queries";
import { countDraftSessions } from "@/lib/forms/draft_queries";
import type { Locale } from "@/lib/i18n/config";
import { getGoogleAccount, userHasFormsAccess } from "@/lib/google/tokens";

export type SidebarShellData = {
  planTier: PlanTier;
  planLabel: string;
  quotaUsed: number;
  quotaLimit: number | null;
  quotaResetLabel: string;
  googleConnected: boolean;
  googleFullyConnected: boolean;
  onboardingDone: number;
  onboardingTotal: number;
  draftCount: number;
  showUpgrade: boolean;
};

export const EMPTY_SIDEBAR_SHELL: SidebarShellData = {
  planTier: "free",
  planLabel: "",
  quotaUsed: 0,
  quotaLimit: null,
  quotaResetLabel: "",
  googleConnected: false,
  googleFullyConnected: false,
  onboardingDone: 0,
  onboardingTotal: 4,
  draftCount: 0,
  showUpgrade: false,
};

function resolvePlanTier(_organizationMetadata: string | null): PlanTier {
  return "free";
}

export async function getSidebarShellData({
  organizationId,
  userId,
  emailVerified,
  locale,
  planLabels,
  quotaResetTemplate,
  organizationMetadata,
}: {
  organizationId: string;
  userId: string;
  emailVerified: boolean;
  locale: Locale;
  planLabels: Record<PlanTier, string>;
  quotaResetTemplate: string;
  organizationMetadata?: string | null;
}): Promise<SidebarShellData> {
  const planTier = resolvePlanTier(organizationMetadata ?? null);
  const quotaLimit = PLAN_FORM_LIMITS[planTier];
  const quotaResetDate = getQuotaResetDate();
  const dateLocale = locale === "fr" ? fr : enUS;
  const resetDay = format(quotaResetDate, locale === "fr" ? "d MMMM" : "MMMM d", {
    locale: dateLocale,
  });

  const [formStats, onboarding, draftCount, googleAccount, googleFullyConnected] =
    await Promise.all([
      getDashboardFormStats(organizationId),
      getOnboardingState(organizationId, emailVerified),
      countDraftSessions(organizationId),
      getGoogleAccount(userId),
      userHasFormsAccess(userId),
    ]);

  const onboardingItems = [
    onboarding.createdFirstForm,
    onboarding.verifiedEmail,
    onboarding.publishedForm,
    onboarding.invitedColleague,
  ];
  const onboardingDone = onboardingItems.filter(Boolean).length;

  return {
    planTier,
    planLabel: planLabels[planTier],
    quotaUsed: formStats.formsCreatedThisMonth,
    quotaLimit,
    quotaResetLabel: quotaResetTemplate.replace("{date}", resetDay),
    googleConnected: Boolean(googleAccount?.accessToken),
    googleFullyConnected: googleFullyConnected,
    onboardingDone,
    onboardingTotal: onboardingItems.length,
    draftCount,
    showUpgrade: planTier === "free" || planTier === "starter",
  };
}
