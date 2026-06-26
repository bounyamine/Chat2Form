"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/locale/language_switcher";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme_toggle";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type LandingHeaderProps = {
  dictionary: Dictionary;
  isAuthenticated: boolean;
};

const navLinks = (nav: Dictionary["nav"]) => [
  { href: "#how-it-works", label: nav.howItWorks },
  { href: "#product", label: nav.product },
  { href: "#pricing", label: nav.pricing },
  { href: "#faq", label: nav.faq },
];

export function LandingHeader({
  dictionary,
  isAuthenticated,
}: LandingHeaderProps) {
  const { nav } = dictionary;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="section-container flex h-14 items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative size-8 shrink-0 overflow-hidden">
              <Image
                src="/logo.png"
                alt="Chat2Form AI logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-foreground">
              Chat2Form
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[13px] font-medium text-muted-foreground md:flex">
            {navLinks(nav).map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 sm:flex">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>

            {isAuthenticated ? (
              <Button
                render={<Link href="/app" />}
                nativeButton={false}
                size="sm"
                className="h-8 rounded-lg px-4 text-[13px]"
              >
                {nav.dashboard}
              </Button>
            ) : (
              <Button
                render={<Link href="/sign-in?callbackUrl=%2Fapp" />}
                nativeButton={false}
                size="sm"
                className="h-8 rounded-lg px-4 text-[13px]"
              >
                {nav.cta}
              </Button>
            )}

            <button
              onClick={() => setSidebarOpen(true)}
              className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground md:hidden"
              aria-label="Open menu"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path
                  d="M3 5h14M3 10h14M3 15h14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-72 flex-col border-l border-border bg-background transition-transform duration-200 md:hidden ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="relative size-8 shrink-0 overflow-hidden">
              <Image
                src="/logo.png"
                alt="Chat2Form AI logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-foreground">
              Chat2Form
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="flex size-8 items-center justify-center text-muted-foreground"
            aria-label="Close menu"
          >
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path
                d="M3 3l12 12M15 3L3 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 p-3">
          {navLinks(nav).map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-border p-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-muted-foreground">
              {dictionary.common.language} / {dictionary.common.theme}
            </span>
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
          {isAuthenticated ? (
            <Button
              render={<Link href="/app" />}
              nativeButton={false}
              className="w-full rounded-lg"
              onClick={() => setSidebarOpen(false)}
            >
              {nav.dashboard}
            </Button>
          ) : (
            <Button
              render={<Link href="/sign-in?callbackUrl=%2Fapp" />}
              nativeButton={false}
              className="w-full rounded-lg"
              onClick={() => setSidebarOpen(false)}
            >
              {nav.cta}
            </Button>
          )}
        </div>
      </aside>
    </>
  );
}
