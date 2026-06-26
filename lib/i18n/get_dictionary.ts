import { dictionary as enDictionary } from "@/lib/i18n/dictionaries/en";
import { dictionary as frDictionary } from "@/lib/i18n/dictionaries/fr";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";

const dictionaries: Record<Locale, Dictionary> = {
  en: enDictionary,
  fr: frDictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
