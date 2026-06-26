import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { member, organization } from "@/lib/db/schema";

export type OrganizationRole = "owner" | "admin" | "member";

const roleRank: Record<OrganizationRole, number> = {
  member: 1,
  admin: 2,
  owner: 3,
};

export const listUserOrganizations = cache(async () => {
  const session = await getSession();
  if (!session) return [];

  try {
    const rows = await db
      .select({
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        logo: organization.logo,
        createdAt: organization.createdAt,
        metadata: organization.metadata,
      })
      .from(member)
      .innerJoin(
        organization,
        eq(member.organizationId, organization.id),
      )
      .where(eq(member.userId, session.user.id));

    return rows;
  } catch (error) {
    console.error("[auth] listUserOrganizations failed:", error);
    return [];
  }
});

export const getActiveOrganization = cache(async () => {
  const session = await getSession();
  if (!session) return null;

  const organizations = await listUserOrganizations();
  const activeId = session.session.activeOrganizationId;

  if (activeId) {
    const active = organizations.find((org) => org.id === activeId);
    if (active) return active;
  }

  return organizations[0] ?? null;
});

export async function requireOrganization() {
  const session = await requireSessionWithOrgCheck();
  const organization = await getActiveOrganization();

  if (!organization) {
    redirect("/onboarding/organization");
  }

  const membership = await getMembership(session.user.id, organization.id);
  if (!membership) {
    redirect("/onboarding/organization");
  }

  return { session, organization, membership };
}

async function requireSessionWithOrgCheck() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function getMembership(
  userId: string,
  organizationId: string,
) {
  return db.query.member.findFirst({
    where: and(
      eq(member.userId, userId),
      eq(member.organizationId, organizationId),
    ),
  });
}

export async function requireOrgRole(minRole: OrganizationRole) {
  const { session, organization } = await requireOrganization();
  const membership = await getMembership(session.user.id, organization.id);

  if (!membership) {
    redirect("/onboarding/organization");
  }

  const currentRole = membership.role as OrganizationRole;
  if (roleRank[currentRole] < roleRank[minRole]) {
    redirect("/app");
  }

  return { session, organization, membership };
}

export async function getFullOrganization() {
  const organization = await getActiveOrganization();
  if (!organization) return null;

  const fullOrganization = await auth.api.getFullOrganization({
    query: {
      organizationId: organization.id,
      membersLimit: 100,
    },
    headers: await headers(),
  });

  return fullOrganization;
}

export { slugifyOrganizationName } from "@/lib/auth/slugify_organization";
