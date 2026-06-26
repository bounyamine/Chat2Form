import type { Metadata } from "next";

import { DashboardRightSidebar } from "@/components/dashboard/dashboard_right_sidebar";
import { DashboardStatCards } from "@/components/dashboard/dashboard_stat_cards";
import { FormAiCreator } from "@/components/dashboard/form_ai_creator";
import { OnboardingChecklist } from "@/components/dashboard/onboarding_checklist";
import { PendingPromptHandler } from "@/components/dashboard/pending_prompt_handler";
import { getAppContextWithMembers } from "@/lib/auth/app_context";
import {
  buildDashboardHomeData,
  pickRecentForms,
} from "@/lib/dashboard/home_data";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.dashboard.home.metaTitle,
    description: dictionary.dashboard.home.metaDescription,
  };
}

export default async function AppHomePage() {
  const { session, organization, locale } = await getAppContextWithMembers();
  const dictionary = getDictionary(locale);
  const { home } = dictionary.dashboard;

  const dashboardData = await buildDashboardHomeData({
    organizationId: organization.id,
    userId: session.user.id,
    emailVerified: session.user.emailVerified,
    locale,
    planLabel: home.stats.planFree,
    quotaResetTemplate: home.stats.quotaReset,
  });

  const recentForms = pickRecentForms(dashboardData.formViews, 3);
  const firstName = session.user.name.split(" ")[0] ?? session.user.name;

  return (
    <>
      <PendingPromptHandler />
      <div className="-mx-4 flex min-h-[calc(100dvh-7rem)] w-[calc(100%+2rem)] sm:-mx-6 sm:w-[calc(100%+3rem)] md:-mx-8 md:w-[calc(100%+4rem)]">
        <div className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-5 sm:px-6 md:px-8 lg:gap-8 lg:py-6">
          <header>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {home.welcome.replace("{name}", firstName)}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {home.subtitle}
            </p>
          </header>

          <DashboardStatCards
            data={dashboardData.statCards}
            labels={home.stats}
          />

          <div id="create-form">
            <FormAiCreator
              title={home.ai.title}
              description={home.ai.description}
              placeholder={home.ai.placeholder}
              ctaLabel={home.ai.cta}
              enterHint={home.ai.enterHint}
              promptChips={[home.ai.chip1, home.ai.chip2, home.ai.chip3]}
            />
          </div>

          <OnboardingChecklist
            state={dashboardData.onboarding}
            labels={home.onboarding}
          />
        </div>

        <DashboardRightSidebar
          activityItems={dashboardData.activityItems}
          weeklyData={dashboardData.weeklyData}
          weeklyTrend={dashboardData.weeklyTrend}
          forms={recentForms}
          locale={locale}
          labels={{
            panelTitle: home.sidebar.panelTitle,
            liveActivity: home.sidebar.liveActivity,
            respondedTo: home.sidebar.respondedTo,
            weeklyResponses: home.sidebar.weeklyResponses,
            emptyActivity: home.sidebar.emptyActivity,
            weekDays: home.sidebar.weekDays,
            recentForms: {
              ...home.history,
              empty: home.history.empty,
              status: {
                draft: home.history.status.draft,
                published: home.history.status.active,
                archived: home.history.status.archived,
              },
            },
          }}
        />
      </div>
    </>
  );
}
