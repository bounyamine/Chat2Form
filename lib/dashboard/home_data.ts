import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";

import {
  buildLiveActivityFromResponses,
  buildResponseStatsSummary,
  buildWeeklyResponseAnalytics,
  buildWeeklyTrend,
  aggregateResponseCounts,
} from "@/lib/dashboard/response_stats";
import {
  getDashboardFormStats,
  getOnboardingState,
  getQuotaResetDate,
  PLAN_FORM_LIMITS,
  type PlanTier,
} from "@/lib/dashboard/queries";
import { enrichFormsWithResponseCounts } from "@/lib/forms/map_to_view";
import { listFormsForOrganization } from "@/lib/forms/queries";
import { fetchOrganizationResponseStats } from "@/lib/google/forms/responses";
import { getGoogleClients, userHasFormsAccess } from "@/lib/google/tokens";
import type { FormView } from "@/lib/forms/form_view";
import type { Locale } from "@/lib/i18n/config";

export type DashboardStatCardsData = {
  responsesThisMonth: number;
  responsesTrend?: string;
  completionRate: number;
  completionTrend?: string;
  activeForms: number;
  draftForms: number;
  quotaUsed: number;
  quotaLimit: number | null;
  planLabel: string;
  quotaResetLabel: string;
};

type BuildDashboardHomeDataInput = {
  organizationId: string;
  userId: string;
  emailVerified: boolean;
  locale: Locale;
  planTier?: PlanTier;
  planLabel: string;
  quotaResetTemplate: string;
};

async function loadResponseStats(userId: string, organizationId: string) {
  const forms = await listFormsForOrganization(organizationId);
  const publishedForms = forms.filter((form) => form.status === "published");

  const hasAccess = await userHasFormsAccess(userId);
  if (!hasAccess || publishedForms.length === 0) {
    return {
      forms,
      publishedForms,
      stats: [],
      responseCounts: new Map<string, number>(),
    };
  }

  try {
    const { forms: formsClient } = await getGoogleClients(userId);
    const stats = await fetchOrganizationResponseStats(
      formsClient,
      publishedForms.map((form) => form.googleFormId),
    );

    return {
      forms,
      publishedForms,
      stats,
      responseCounts: aggregateResponseCounts(stats),
    };
  } catch {
    return {
      forms,
      publishedForms,
      stats: [],
      responseCounts: new Map<string, number>(),
    };
  }
}

export async function buildDashboardHomeData({
  organizationId,
  userId,
  emailVerified,
  locale,
  planTier = "free",
  planLabel,
  quotaResetTemplate,
}: BuildDashboardHomeDataInput) {
  const [formStats, onboarding, responseData] = await Promise.all([
    getDashboardFormStats(organizationId),
    getOnboardingState(organizationId, emailVerified),
    loadResponseStats(userId, organizationId),
  ]);

  const quotaLimit = PLAN_FORM_LIMITS[planTier];
  const quotaResetDate = getQuotaResetDate();
  const dateLocale = locale === "fr" ? fr : enUS;
  const resetDay = format(quotaResetDate, locale === "fr" ? "d MMMM" : "MMMM d", {
    locale: dateLocale,
  });

  const responseSummary = buildResponseStatsSummary(
    responseData.stats,
    responseData.publishedForms,
    locale,
  );

  const statCards: DashboardStatCardsData = {
    responsesThisMonth: responseSummary.responsesThisMonth,
    responsesTrend: responseSummary.responsesTrend,
    completionRate: responseSummary.completionRate,
    completionTrend: responseSummary.completionTrend,
    activeForms: formStats.publishedForms + formStats.draftForms,
    draftForms: formStats.draftForms,
    quotaUsed: formStats.formsCreatedThisMonth,
    quotaLimit,
    planLabel,
    quotaResetLabel: quotaResetTemplate.replace("{date}", resetDay),
  };

  const weeklyData = buildWeeklyResponseAnalytics(responseData.stats, locale);
  const weeklyTrend = buildWeeklyTrend(responseData.stats, locale);
  const activityItems = buildLiveActivityFromResponses(
    responseData.forms,
    responseData.stats,
    locale,
  );
  const formViews = enrichFormsWithResponseCounts(
    responseData.forms,
    responseData.responseCounts,
  );

  return {
    statCards,
    onboarding,
    weeklyData,
    weeklyTrend,
    formViews,
    activityItems,
  };
}

export function pickRecentForms(forms: FormView[], limit = 3): FormView[] {
  return [...forms]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, limit);
}
