"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SidebarMenuButton } from "@/components/ui/sidebar";

type SidebarCreateButtonProps = {
  label: string;
};

export function SidebarCreateButton({ label }: SidebarCreateButtonProps) {
  return (
    <SidebarMenuButton
      className="h-10 bg-brand text-brand-foreground hover:bg-brand/90 hover:text-brand-foreground group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center"
      tooltip={label}
      render={<Link href="/app#create-form" />}
    >
      <Plus className="size-[1.125rem] shrink-0" />
      <span className="group-data-[collapsible=icon]:hidden">{label}</span>
    </SidebarMenuButton>
  );
}
