import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth, type Session } from "@/lib/auth/auth";

export const getSession = cache(async (): Promise<Session | null> => {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    return session;
  } catch (error) {
    console.error("[auth] getSession failed:", error);
    return null;
  }
});

export async function requireSession(callbackUrl?: string): Promise<Session> {
  const session = await getSession();

  if (!session) {
    const params = callbackUrl
      ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "";
    redirect(`/sign-in${params}`);
  }

  return session;
}
