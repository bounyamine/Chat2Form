import { cookies, headers } from "next/headers";

import {
  localeCookieName,
  locales,
  type Locale,
} from "@/lib/i18n/config";
import { parseAcceptLanguage } from "@/lib/i18n/parse_accept_language";

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(localeCookieName)?.value;

  if (cookieLocale && isLocale(cookieLocale)) {
    return cookieLocale;
  }

  const requestHeaders = await headers();
  return parseAcceptLanguage(requestHeaders.get("accept-language"));
}
