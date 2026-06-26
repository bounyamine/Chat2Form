"use client";

import { useRouter } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth/auth_client";

type OrganizationOption = {
  id: string;
  name: string;
};

type OrganizationSwitcherProps = {
  organizations: OrganizationOption[];
  activeOrganizationId?: string | null;
  label: string;
  className?: string;
};

export function OrganizationSwitcher({
  organizations,
  activeOrganizationId,
  label,
  className,
}: OrganizationSwitcherProps) {
  const router = useRouter();

  if (organizations.length <= 1) {
    const organization = organizations[0];
    if (!organization) return null;

    return (
      <span className="truncate text-sm text-muted-foreground">
        {organization.name}
      </span>
    );
  }

  async function handleChange(organizationId: string | null) {
    if (!organizationId) return;
    await authClient.organization.setActive({ organizationId });
    router.refresh();
  }

  return (
    <Select
      value={activeOrganizationId ?? organizations[0]?.id}
      onValueChange={handleChange}
    >
      <SelectTrigger
        className={className ?? "w-full min-w-40 sm:w-48"}
        aria-label={label}
      >
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {organizations.map((organization) => (
          <SelectItem key={organization.id} value={organization.id}>
            {organization.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
