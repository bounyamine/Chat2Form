import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { GoogleSignInButton } from "@/components/auth/google_sign_in_button";
import { getDictionary } from "@/lib/i18n/get_dictionary";
import { getLocale } from "@/lib/i18n/get_locale";
import { getSession } from "@/lib/auth/session";

type SignInPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.auth.signIn.metaTitle,
    description: dictionary.auth.signIn.metaDescription,
  };
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const session = await getSession();
  const { callbackUrl } = await searchParams;

  if (session) {
    redirect(callbackUrl ?? "/app");
  }

  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const { signIn } = dictionary.auth;

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center px-4 py-16">
      {/* Subtle background glow */}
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

        {/* Card */}
        <div className="rounded-2xl border border-border/60 bg-background/80 p-8 shadow-sm backdrop-blur-sm">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {signIn.title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {signIn.subtitle}
            </p>
          </div>

          <GoogleSignInButton
            label={signIn.google}
            callbackUrl={callbackUrl ?? "/app"}
          />

          {/* Trust badges */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-brand">
                <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Free to start
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-brand">
                <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Lives on your Google Drive
            </span>
          </div>
        </div>

        {/* Back link */}
        <p className="mt-5 text-center text-sm text-muted-foreground">
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {signIn.backHome}
          </Link>
        </p>
      </div>
    </div>
  );
}