import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import type { Session } from "@/lib/auth/auth";
import { getMembership } from "@/lib/auth/organization";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { member, organization } from "@/lib/db/schema";

type OrganizationRow = typeof organization.$inferSelect;
type MemberRow = typeof member.$inferSelect;

export type ApiAuthSuccess = {
  response?: undefined;
  session: Session;
  organization: OrganizationRow;
  membership: MemberRow;
};

export type ApiAuthFailure = {
  response: NextResponse;
};

export async function requireOrganizationApi(): Promise<
  ApiAuthSuccess | ApiAuthFailure
> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        response: NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }),
      };
    }

    const activeId = session.session.activeOrganizationId;
    let organizationRow: OrganizationRow | undefined;

    if (activeId) {
      const membership = await getMembership(session.user.id, activeId);
      if (membership) {
        organizationRow = await db.query.organization.findFirst({
          where: eq(organization.id, activeId),
        });
        if (organizationRow) {
          return { session, organization: organizationRow, membership };
        }
      }
    }

    const fallback = await db
      .select({
        organization: organization,
        membership: member,
      })
      .from(member)
      .innerJoin(organization, eq(member.organizationId, organization.id))
      .where(eq(member.userId, session.user.id))
      .limit(1);

    const row = fallback[0];
    if (!row) {
      return {
        response: NextResponse.json(
          { error: "NO_ORGANIZATION" },
          { status: 403 },
        ),
      };
    }

    return {
      session,
      organization: row.organization,
      membership: row.membership,
    };
  } catch (error) {
    console.error("[auth] requireOrganizationApi failed:", error);
    return {
      response: NextResponse.json(
        { error: "DATABASE_UNAVAILABLE" },
        { status: 503 },
      ),
    };
  }
}
