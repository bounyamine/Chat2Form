import { and, count, eq, gte } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { form, invitation, member } from "@/lib/db/schema";

export type DashboardFormStats = {
  totalForms: number;
  publishedForms: number;
  draftForms: number;
  archivedForms: number;
  formsCreatedThisMonth: number;
};

export type OnboardingState = {
  createdFirstForm: boolean;
  verifiedEmail: boolean;
  publishedForm: boolean;
  invitedColleague: boolean;
};

export type PlanTier = "free" | "starter" | "pro" | "business";

export const PLAN_FORM_LIMITS: Record<PlanTier, number | null> = {
  free: 5,
  starter: 25,
  pro: null,
  business: null,
};

function startOfCurrentMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function startOfNextMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

export function getQuotaResetDate() {
  return startOfNextMonth();
}

export async function getDashboardFormStats(
  organizationId: string,
): Promise<DashboardFormStats> {
  const rows = await db
    .select({
      status: form.status,
      createdAt: form.createdAt,
    })
    .from(form)
    .where(eq(form.organizationId, organizationId));

  const monthStart = startOfCurrentMonth();

  return {
    totalForms: rows.length,
    publishedForms: rows.filter((row) => row.status === "published").length,
    draftForms: rows.filter((row) => row.status === "draft").length,
    archivedForms: rows.filter((row) => row.status === "archived").length,
    formsCreatedThisMonth: rows.filter((row) => row.createdAt >= monthStart)
      .length,
  };
}

export async function getMemberCount(organizationId: string) {
  const [result] = await db
    .select({ value: count() })
    .from(member)
    .where(eq(member.organizationId, organizationId));

  return Number(result?.value ?? 0);
}

export async function getOnboardingState(
  organizationId: string,
  emailVerified: boolean,
): Promise<OnboardingState> {
  const stats = await getDashboardFormStats(organizationId);

  const [memberResult, invitationResult] = await Promise.all([
    db
      .select({ value: count() })
      .from(member)
      .where(eq(member.organizationId, organizationId)),
    db
      .select({ value: count() })
      .from(invitation)
      .where(eq(invitation.organizationId, organizationId)),
  ]);

  const memberTotal = Number(memberResult[0]?.value ?? 0);
  const invitationTotal = Number(invitationResult[0]?.value ?? 0);

  return {
    createdFirstForm: stats.totalForms > 0,
    verifiedEmail: emailVerified,
    publishedForm: stats.publishedForms > 0,
    invitedColleague: memberTotal > 1 || invitationTotal > 0,
  };
}

export async function countFormsSince(
  organizationId: string,
  since: Date,
) {
  const [result] = await db
    .select({ value: count() })
    .from(form)
    .where(
      and(
        eq(form.organizationId, organizationId),
        gte(form.createdAt, since),
      ),
    );

  return Number(result?.value ?? 0);
}
