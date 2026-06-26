import type { Metadata } from "next";

import { InviteMemberDialog } from "@/components/auth/invite_member_dialog";
import { MembersTable } from "@/components/auth/members_table";
import { PageContainer } from "@/components/dashboard/page_container";
import { PageHeader } from "@/components/dashboard/page_header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getFullOrganization,
  requireOrganization,
} from "@/lib/auth/organization";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.auth.organization.metaTitle,
    description: dictionary.auth.organization.metaDescription,
  };
}

export default async function OrganizationSettingsPage() {
  const { session, organization } = await requireOrganization();
  const fullOrganization = await getFullOrganization();
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { organization: orgLabels } = dictionary.auth;

  const members =
    fullOrganization?.members?.map((member) => ({
      id: member.id,
      role: member.role,
      user: {
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        image: member.user.image,
      },
    })) ?? [];

  const invitations = fullOrganization?.invitations ?? [];
  const currentMembership = fullOrganization?.members?.find(
    (member) => member.userId === session.user.id,
  );
  const canManage =
    currentMembership?.role === "owner" ||
    currentMembership?.role === "admin";

  return (
    <PageContainer>
      <PageHeader
        title={orgLabels.title}
        description={orgLabels.subtitle}
        actions={
          canManage ? (
            <InviteMemberDialog
              organizationId={organization.id}
              labels={{
                trigger: orgLabels.inviteTrigger,
                title: orgLabels.inviteTitle,
                description: orgLabels.inviteDescription,
                email: orgLabels.inviteEmail,
                role: orgLabels.inviteRole,
                admin: orgLabels.roleAdmin,
                member: orgLabels.roleMember,
                submit: orgLabels.inviteSubmit,
                error: orgLabels.inviteError,
                success: orgLabels.inviteSuccess,
              }}
            />
          ) : null
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{orgLabels.membersTitle}</CardTitle>
          <CardDescription>
            {orgLabels.membersDescription.replace("{org}", organization.name)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MembersTable
            members={members}
            currentUserId={session.user.id}
            canManage={canManage}
            organizationId={organization.id}
            labels={{
              name: orgLabels.columnName,
              email: orgLabels.columnEmail,
              role: orgLabels.columnRole,
              actions: orgLabels.columnActions,
              remove: orgLabels.removeMember,
              owner: orgLabels.roleOwner,
              admin: orgLabels.roleAdmin,
              member: orgLabels.roleMember,
              you: orgLabels.youLabel,
            }}
          />
        </CardContent>
      </Card>

      {invitations.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{orgLabels.pendingTitle}</CardTitle>
            <CardDescription>{orgLabels.pendingDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {invitations.map((invitation) => (
                <li
                  key={invitation.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <span>{invitation.email}</span>
                  <span className="text-muted-foreground">
                    {invitation.role ?? orgLabels.roleMember} · {invitation.status}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </PageContainer>
  );
}
