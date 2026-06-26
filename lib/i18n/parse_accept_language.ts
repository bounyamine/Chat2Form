import { defaultLocale, locales, type Locale } from "@/lib/i18n/config";

export function parseAcceptLanguage(header: string | null): Locale {
  if (!header) {
    return defaultLocale;
  }

  const rankedLanguages = header
    .split(",")
    .map((part) => {
      const [languageTag, qualityPart] = part.trim().split(";");
      const quality = qualityPart?.startsWith("q=")
        ? Number.parseFloat(qualityPart.slice(2))
        : 1;

      return {
        language: languageTag.toLowerCase().split("-")[0],
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    .sort((left, right) => right.quality - left.quality);

  for (const { language } of rankedLanguages) {
    if (locales.includes(language as Locale)) {
      return language as Locale;
    }
  }

  return defaultLocale;
}
