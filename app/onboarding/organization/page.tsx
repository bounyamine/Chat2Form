import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { CreateOrganizationForm } from "@/components/auth/create_organization_form";
import { listUserOrganizations } from "@/lib/auth/organization";
import { requireSession } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.auth.onboarding.metaTitle,
    description: dictionary.auth.onboarding.metaDescription,
  };
}

export default async function OnboardingOrganizationPage() {
  await requireSession("/onboarding/organization");
  const organizations = await listUserOrganizations();
  if (organizations.length > 0) redirect("/app");

  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { onboarding } = dictionary.auth;

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center px-4 py-16">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="relative h-14 w-14 drop-shadow-md">
            <Image
              src="/logo.png"
              alt="Chat2Form AI logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            Chat2Form<span className="text-brand"> AI</span>
          </span>
        </div>

        {/* Step indicator */}
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="h-1.5 w-8 rounded-full bg-muted" />
          <div className="h-1.5 w-8 rounded-full bg-brand" />
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border/60 bg-background/80 p-8 shadow-sm backdrop-blur-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {onboarding.title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {onboarding.subtitle}
            </p>
          </div>

          <CreateOrganizationForm
            labels={{
              name: onboarding.nameLabel,
              slug: onboarding.slugLabel,
              submit: onboarding.submit,
              error: onboarding.error,
            }}
          />
        </div>
      </div>
    </div>
  );
}