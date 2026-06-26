import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AcceptInvitationClient } from "@/components/auth/accept_invitation_client";
import { getSession } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

type InvitePageProps = {
  params: Promise<{ invitationId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.auth.invite.metaTitle,
    description: dictionary.auth.invite.metaDescription,
  };
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { invitationId } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(`/invite/${invitationId}`)}`);
  }

  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { invite } = dictionary.auth;

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <AcceptInvitationClient
        invitationId={invitationId}
        labels={{
          title: invite.title,
          description: invite.description,
          accept: invite.accept,
          error: invite.error,
        }}
      />
    </div>
  );
}
