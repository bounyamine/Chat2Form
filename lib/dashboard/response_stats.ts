import {
  format,
  formatDistanceToNow,
  startOfDay,
  subDays,
} from "date-fns";
import { enUS, fr } from "date-fns/locale";

import type { AnalyticsPoint, ResponseActivityItem } from "@/lib/forms/form_view";
import type { GoogleFormResponseStats } from "@/lib/google/forms/responses";
import type { DbForm } from "@/lib/forms/queries";
import type { Locale } from "@/lib/i18n/config";

const avatarColors = [
  "bg-accent-warm text-foreground",
  "bg-brand-muted text-brand",
  "bg-google/15 text-google",
  "bg-muted text-muted-foreground",
];

function formatTrend(current: number, previous: number, locale: Locale) {
  if (previous === 0) {
    if (current === 0) return undefined;
    return locale === "fr" ? "+ 100%" : "+100%";
  }

  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return undefined;
  const sign = pct > 0 ? "+" : "";
  return locale === "fr" ? `${sign} ${pct}%` : `${sign}${pct}%`;
}

function displayNameFromEmail(email: string) {
  const local = email.split("@")[0] ?? email;
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length === 0) return email;
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function aggregateResponseCounts(
  stats: GoogleFormResponseStats[],
): Map<string, number> {
  return new Map(stats.map((item) => [item.googleFormId, item.totalCount]));
}

export function buildResponseStatsSummary(
  stats: GoogleFormResponseStats[],
  publishedForms: DbForm[],
  locale: Locale,
) {
  const responsesThisMonth = stats.reduce(
    (sum, item) => sum + item.thisMonthCount,
    0,
  );
  const responsesLastMonth = stats.reduce(
    (sum, item) => sum + item.lastMonthCount,
    0,
  );

  const publishedWithResponses = publishedForms.filter((form) => {
    const count =
      stats.find((item) => item.googleFormId === form.googleFormId)
        ?.totalCount ?? 0;
    return count > 0;
  }).length;

  const completionRate =
    publishedForms.length > 0
      ? Math.round((publishedWithResponses / publishedForms.length) * 100)
      : 0;

  const previousWithResponses = publishedForms.filter((form) => {
    const statsForForm = stats.find(
      (item) => item.googleFormId === form.googleFormId,
    );
    return (statsForForm?.lastMonthCount ?? 0) > 0;
  }).length;

  const previousCompletionRate =
    publishedForms.length > 0
      ? Math.round((previousWithResponses / publishedForms.length) * 100)
      : 0;

  return {
    responsesThisMonth,
    responsesTrend: formatTrend(
      responsesThisMonth,
      responsesLastMonth,
      locale,
    ),
    completionRate,
    completionTrend:
      publishedForms.length > 0
        ? formatTrend(completionRate, previousCompletionRate, locale)
        : undefined,
  };
}

export function buildWeeklyResponseAnalytics(
  stats: GoogleFormResponseStats[],
  locale: Locale,
): AnalyticsPoint[] {
  const dateLocale = locale === "fr" ? fr : enUS;
  const today = startOfDay(new Date());
  const days = Array.from({ length: 7 }, (_, index) =>
    subDays(today, 6 - index),
  );

  const allResponses = stats.flatMap((item) => item.responses);

  return days.map((day) => {
    const nextDay = subDays(day, -1);
    const count = allResponses.filter((response) => {
      const createdAt = new Date(response.createTime);
      return createdAt >= day && createdAt < nextDay;
    }).length;

    return {
      date: format(day, locale === "fr" ? "EEE" : "EEE", { locale: dateLocale }),
      responses: count,
    };
  });
}

export function buildWeeklyTrend(stats: GoogleFormResponseStats[], locale: Locale) {
  const weekly = buildWeeklyResponseAnalytics(stats, locale);
  const total = weekly.reduce((sum, point) => sum + point.responses, 0);
  const firstHalf = weekly.slice(0, 3).reduce((sum, point) => sum + point.responses, 0);
  const secondHalf = weekly.slice(4).reduce((sum, point) => sum + point.responses, 0);

  if (total === 0) return undefined;
  return formatTrend(secondHalf, firstHalf, locale);
}

export function buildLiveActivityFromResponses(
  forms: DbForm[],
  stats: GoogleFormResponseStats[],
  locale: Locale,
  limit = 3,
): ResponseActivityItem[] {
  const dateLocale = locale === "fr" ? fr : enUS;
  const formByGoogleId = new Map(
    forms.map((form) => [form.googleFormId, form.title]),
  );

  const events = stats
    .flatMap((item) =>
      item.responses.map((response) => ({
        ...response,
        formTitle: formByGoogleId.get(item.googleFormId) ?? "",
        googleFormId: item.googleFormId,
      })),
    )
    .filter((event) => event.formTitle)
    .sort(
      (a, b) =>
        new Date(b.createTime).getTime() - new Date(a.createTime).getTime(),
    )
    .slice(0, limit);

  return events.map((event, index) => {
    const name = event.respondentEmail
      ? displayNameFromEmail(event.respondentEmail)
      : locale === "fr"
        ? "Répondant"
        : "Respondent";

    return {
      id: event.responseId,
      initials: initialsFromName(name),
      name,
      formTitle: event.formTitle,
      timeAgo: formatDistanceToNow(new Date(event.createTime), {
        addSuffix: true,
        locale: dateLocale,
      }),
      colorClass: avatarColors[index % avatarColors.length],
      createdAt: new Date(event.createTime),
    };
  });
}
