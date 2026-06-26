"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient } from "@/lib/auth/auth_client";

type MemberRow = {
  id: string;
  role: string;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
};

type MembersTableProps = {
  members: MemberRow[];
  currentUserId: string;
  canManage: boolean;
  organizationId: string;
  labels: {
    name: string;
    email: string;
    role: string;
    actions: string;
    remove: string;
    owner: string;
    admin: string;
    member: string;
    you: string;
  };
};

const roleLabels = (labels: MembersTableProps["labels"]) => ({
  owner: labels.owner,
  admin: labels.admin,
  member: labels.member,
});

export function MembersTable({
  members,
  currentUserId,
  canManage,
  organizationId,
  labels,
}: MembersTableProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const roleName = roleLabels(labels);

  async function handleRoleChange(memberId: string, role: string) {
    setPendingId(memberId);
    await authClient.organization.updateMemberRole({
      memberId,
      role: role as "owner" | "admin" | "member",
      organizationId,
    });
    router.refresh();
    setPendingId(null);
  }

  async function handleRemove(memberId: string) {
    setPendingId(memberId);
    await authClient.organization.removeMember({
      memberIdOrEmail: memberId,
      organizationId,
    });
    router.refresh();
    setPendingId(null);
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{labels.name}</TableHead>
          <TableHead>{labels.email}</TableHead>
          <TableHead>{labels.role}</TableHead>
          {canManage ? <TableHead>{labels.actions}</TableHead> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => {
          const isSelf = member.user.id === currentUserId;
          const isOwner = member.role === "owner";

          return (
            <TableRow key={member.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span>{member.user.name}</span>
                  {isSelf ? (
                    <Badge variant="secondary">{labels.you}</Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell>{member.user.email}</TableCell>
              <TableCell>
                {canManage && !isOwner && !isSelf ? (
                  <Select
                    value={member.role}
                    onValueChange={(role) => {
                      if (role) handleRoleChange(member.id, role);
                    }}
                    disabled={pendingId === member.id}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">{labels.admin}</SelectItem>
                      <SelectItem value="member">{labels.member}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant="outline">
                    {roleName[member.role as keyof typeof roleName] ?? member.role}
                  </Badge>
                )}
              </TableCell>
              {canManage ? (
                <TableCell>
                  {!isOwner && !isSelf ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={pendingId === member.id}
                      onClick={() => handleRemove(member.id)}
                    >
                      {labels.remove}
                    </Button>
                  ) : null}
                </TableCell>
              ) : null}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
