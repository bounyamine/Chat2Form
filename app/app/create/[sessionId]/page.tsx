import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound, redirect } from "next/navigation";

import { requireOrganization } from "@/lib/auth/organization";
import {
  getSessionForOrg,
  mapSessionRow,
} from "@/lib/forms/sessions";
import { userHasFormsAccess } from "@/lib/google/tokens";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

import CreateFormLoading from "./loading";

const FormCreationWorkspace = dynamic(
  () =>
    import("@/components/form_creation/form_creation_workspace").then(
      (mod) => mod.FormCreationWorkspace,
    ),
  { loading: () => <CreateFormLoading /> },
);

type CreateFormPageProps = {
  params: Promise<{ sessionId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Create form — Chat2Form AI",
    description: "Create a Google Form with AI assistance.",
  };
}

export default async function CreateFormPage({ params }: CreateFormPageProps) {
  const { sessionId } = await params;

  const [{ session, organization }, locale] = await Promise.all([
    requireOrganization(),
    getLocale(),
  ]);

  const dictionary = getDictionary(locale);
  const { formCreation } = dictionary.dashboard;
  const { shell } = dictionary.dashboard;
  const { app: authApp } = dictionary.auth;

  const [row, hasGoogleFormsAccess] = await Promise.all([
    getSessionForOrg(sessionId, organization.id),
    userHasFormsAccess(session.user.id),
  ]);

  if (!row) {
    notFound();
  }

  if (row.userId !== session.user.id) {
    redirect("/app");
  }

  return (
    <FormCreationWorkspace
      sessionId={sessionId}
      initialSession={mapSessionRow(row)}
      locale={locale}
      labels={formCreation}
      authLabels={{
        settings: authApp.organizationSettings,
        signOut: authApp.signOut,
        account: authApp.account,
        notifications: shell.notifications,
      }}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
      hasGoogleFormsAccess={hasGoogleFormsAccess}
    />
  );
}
