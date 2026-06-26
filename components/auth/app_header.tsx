import Image from "next/image";
import Link from "next/link";

import { OrganizationSwitcher } from "@/components/auth/organization_switcher";
import { UserMenu } from "@/components/auth/user_menu";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type AppHeaderProps = {
  dictionary: Dictionary;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  organizations: Array<{ id: string; name: string }>;
  activeOrganizationId?: string | null;
};

export function AppHeader({
  dictionary,
  user,
  organizations,
  activeOrganizationId,
}: AppHeaderProps) {
  const { app } = dictionary.auth;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="section-container flex h-16 items-center justify-between gap-4">
        <Link href="/app" className="flex items-center gap-2.5">
          <div className="relative size-8 shrink-0 overflow-hidden">
            <Image
              src="/logo.png"
              alt="Chat2Form AI logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">
            Chat2Form<span className="text-brand"> AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <OrganizationSwitcher
            organizations={organizations}
            activeOrganizationId={activeOrganizationId}
            label={app.switchOrganization}
          />
          <UserMenu
            user={user}
            labels={{
              settings: app.organizationSettings,
              signOut: app.signOut,
              account: app.account,
            }}
          />
        </div>
      </div>
    </header>
  );
}
