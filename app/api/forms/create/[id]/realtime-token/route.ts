import { getClientSubscriptionToken } from "inngest/react";
import { NextResponse } from "next/server";

import { requireOrganizationApi } from "@/lib/auth/require_api";
import { formCreationChannel } from "@/lib/inngest/channels/form_creation";
import { inngest } from "@/lib/inngest/client";
import { getSessionForOrg } from "@/lib/forms/sessions";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireOrganizationApi();
  if (authResult.response) return authResult.response;

  const { id } = await context.params;
  const row = await getSessionForOrg(id, authResult.organization.id);
  if (!row) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const token = await getClientSubscriptionToken(inngest, {
    channel: formCreationChannel({ sessionId: id }),
    topics: ["progress"],
  });

  return NextResponse.json(token);
}
