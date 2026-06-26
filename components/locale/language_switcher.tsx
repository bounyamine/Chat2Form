"use client";

import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocale } from "@/components/locale/locale_provider";
import { localeLabels, locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import {  FR, GB_ENG} from 'country-flag-icons/react/3x2'

const localeFlags: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
};

function LocaleFlag({ locale, className }: { locale: Locale; className?: string }) {
  if (locale === "fr") {
    return (
      <FR title="France" className={cn(
        "inline-flex size-4 shrink-0 overflow-hidden rounded-[3px]",
        className,
      )}/>
    );
  }
  return <GB_ENG title="United Kingdom" className={cn(
    "inline-flex size-4 shrink-0 overflow-hidden rounded-[3px]",
    className,
  )}/>;
}

export function LanguageSwitcher() {
  const { locale, dictionary, isPending, setLocale } = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label={dictionary.common.language}
            disabled={isPending}
            className="h-8 gap-1.5 rounded-lg border-border/80 px-2.5 text-[13px] font-medium"
          />
        }
      >
        <LocaleFlag locale={locale} />
        <span>{localeFlags[locale]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {locales.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => setLocale(option)}
            className="gap-2"
          >
            <LocaleFlag locale={option} />
            <span>{localeLabels[option]}</span>
            {locale === option ? (
              <CheckIcon className="ml-auto size-4 text-brand" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
