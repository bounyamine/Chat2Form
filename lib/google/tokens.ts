import { eq, and } from "drizzle-orm";
import { google } from "googleapis";

import { db } from "@/lib/db/client";
import { account } from "@/lib/db/schema";
import { GOOGLE_FORMS_SCOPES, hasFormsScopes } from "@/lib/google/scopes";

export async function getGoogleAccount(userId: string) {
  const [row] = await db
    .select()
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "google")))
    .limit(1);

  return row ?? null;
}

export async function userHasFormsAccess(userId: string): Promise<boolean> {
  const googleAccount = await getGoogleAccount(userId);
  return hasFormsScopes(googleAccount?.scope);
}

export async function getGoogleOAuthClient(userId: string) {
  const googleAccount = await getGoogleAccount(userId);

  if (!googleAccount?.accessToken) {
    throw new Error("GOOGLE_NOT_CONNECTED");
  }

  if (!hasFormsScopes(googleAccount.scope)) {
    throw new Error("GOOGLE_SCOPES_MISSING");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );

  oauth2Client.setCredentials({
    access_token: googleAccount.accessToken,
    refresh_token: googleAccount.refreshToken ?? undefined,
    expiry_date: googleAccount.accessTokenExpiresAt
      ? googleAccount.accessTokenExpiresAt.getTime()
      : undefined,
  });

  oauth2Client.on("tokens", async (tokens) => {
    const updates: Partial<typeof account.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (tokens.access_token) {
      updates.accessToken = tokens.access_token;
    }
    if (tokens.refresh_token) {
      updates.refreshToken = tokens.refresh_token;
    }
    if (tokens.expiry_date) {
      updates.accessTokenExpiresAt = new Date(tokens.expiry_date);
    }
    if (tokens.scope) {
      updates.scope = tokens.scope;
    }

    await db
      .update(account)
      .set(updates)
      .where(eq(account.id, googleAccount.id));
  });

  try {
    await Promise.race([
      oauth2Client.getAccessToken(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("GOOGLE_TOKEN_TIMEOUT")), 15_000);
      }),
    ]);
  } catch (error) {
    console.error("[google] token refresh failed:", error);
    throw new Error("GOOGLE_TOKEN_EXPIRED");
  }

  return oauth2Client;
}

export async function getGoogleClients(userId: string) {
  const auth = await getGoogleOAuthClient(userId);

  return {
    auth,
    forms: google.forms({ version: "v1", auth }),
    drive: google.drive({ version: "v3", auth }),
  };
}

export { GOOGLE_FORMS_SCOPES };
