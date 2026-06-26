import { ThemeProvider } from "@/components/theme/theme_provider";
import { LocaleProvider } from "@/components/locale/locale_provider";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";

type AppProvidersProps = {
  children: React.ReactNode;
  locale: Locale;
  dictionary: Dictionary;
};

export function AppProviders({
  children,
  locale,
  dictionary,
}: AppProvidersProps) {
  return (
    <LocaleProvider locale={locale} dictionary={dictionary}>
      <ThemeProvider disableTransitionOnChange>{children}</ThemeProvider>
    </LocaleProvider>
  );
}
