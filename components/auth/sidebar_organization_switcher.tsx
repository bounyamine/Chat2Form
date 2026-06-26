"use client";

import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CreateOrganizationForm } from "@/components/auth/create_organization_form";
import { OrganizationAvatar } from "@/components/auth/organization_avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth/auth_client";
import { cn } from "@/lib/utils";

type OrganizationOption = {
  id: string;
  name: string;
  logo?: string | null;
};

type SidebarOrganizationSwitcherProps = {
  organizations: OrganizationOption[];
  activeOrganizationId?: string | null;
  planLabel?: string;
  googleNeedsAttention?: boolean;
  labels: {
    workspace: string;
    organizations: string;
    createOrganization: string;
  };
  createFormLabels: {
    title: string;
    description: string;
    name: string;
    slug: string;
    submit: string;
    error: string;
  };
};

export function SidebarOrganizationSwitcher({
  organizations,
  activeOrganizationId,
  planLabel,
  googleNeedsAttention,
  labels,
  createFormLabels,
}: SidebarOrganizationSwitcherProps) {
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const [createOpen, setCreateOpen] = useState(false);

  const activeOrganization =
    organizations.find((org) => org.id === activeOrganizationId) ??
    organizations[0];

  if (!activeOrganization) {
    return null;
  }

  async function handleSwitch(organizationId: string) {
    if (organizationId === activeOrganizationId) return;
    await authClient.organization.setActive({ organizationId });
    if (isMobile) {
      setOpenMobile(false);
    }
    router.refresh();
  }

  function openCreateDialog() {
    setCreateOpen(true);
    if (isMobile) {
      setOpenMobile(false);
    }
  }

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  tooltip={activeOrganization.name}
                  className="group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                />
              }
            >
              <div className="relative shrink-0">
                <OrganizationAvatar
                  name={activeOrganization.name}
                  logo={activeOrganization.logo}
                  className="size-8"
                />
                {googleNeedsAttention ? (
                  <span
                    className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-sidebar bg-accent-warm"
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">
                  {activeOrganization.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {planLabel ?? labels.workspace}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="start"
              sideOffset={4}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {labels.organizations}
                </DropdownMenuLabel>
                {organizations.map((organization) => {
                  const isActive = organization.id === activeOrganization.id;

                  return (
                    <DropdownMenuItem
                      key={organization.id}
                      onClick={() => handleSwitch(organization.id)}
                      className="gap-2 p-2"
                    >
                      <OrganizationAvatar
                        name={organization.name}
                        logo={organization.logo}
                        className="size-6"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {organization.name}
                      </span>
                      <Check
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={openCreateDialog} className="gap-2">
                <div className="flex size-6 items-center justify-center rounded-md border border-dashed">
                  <Plus className="size-4" />
                </div>
                {labels.createOrganization}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{createFormLabels.title}</DialogTitle>
            <DialogDescription>{createFormLabels.description}</DialogDescription>
          </DialogHeader>
          {createOpen ? (
            <CreateOrganizationForm
              key="sidebar-create-organization"
              labels={{
                name: createFormLabels.name,
                slug: createFormLabels.slug,
                submit: createFormLabels.submit,
                error: createFormLabels.error,
              }}
              onSuccess={() => {
                setCreateOpen(false);
                router.refresh();
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
