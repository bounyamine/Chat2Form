"use client";

import { createContext, useContext, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";

import { setLocale as setLocaleAction } from "@/app/actions/set_locale";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";

type LocaleContextValue = {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (locale: Locale) => void;
  isPending: boolean;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

type LocaleProviderProps = {
  children: React.ReactNode;
  locale: Locale;
  dictionary: Dictionary;
};

export function LocaleProvider({
  children,
  locale,
  dictionary,
}: LocaleProviderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const value = useMemo(
    () => ({
      locale,
      dictionary,
      isPending,
      setLocale: (nextLocale: Locale) => {
        if (nextLocale === locale) {
          return;
        }

        startTransition(async () => {
          await setLocaleAction(nextLocale);
          router.refresh();
        });
      },
    }),
    [dictionary, isPending, locale, router],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useLocale must be used within LocaleProvider");
  }

  return context;
}
