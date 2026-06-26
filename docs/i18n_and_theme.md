# i18n & Theme

FormGo AI supports **English** and **French** without locale segments in the URL, plus **light / dark / system** themes across the app.

## i18n (no URL prefix)

| Concern | Implementation |
| --- | --- |
| Supported locales | `en`, `fr` — see `lib/i18n/config.ts` |
| First visit | `Accept-Language` header parsed by `lib/i18n/parse_accept_language.ts` |
| Persistence | `locale` cookie (set by `proxy.ts` on first visit; updated via `app/actions/set_locale.ts`) |
| Server rendering | `getLocale()` in `lib/i18n/get_locale.ts` reads cookie, then falls back to header |
| Translations | `lib/i18n/dictionaries/en.ts`, `lib/i18n/dictionaries/fr.ts` |
| Client access | `useLocale()` from `components/locale/locale_provider.tsx` |
| UI switcher | `components/locale/language_switcher.tsx` |

Routes stay clean (`/`, not `/en` or `/fr`).

### Adding translations

1. Add keys to `lib/i18n/dictionaries/en.ts`.
2. Mirror the same shape in `lib/i18n/dictionaries/fr.ts` (use `satisfies Dictionary`).
3. In Server Components: `const dictionary = getDictionary(await getLocale())`.
4. In Client Components: `const { dictionary } = useLocale()`.

## Theme (system default)

| Concern | Implementation |
| --- | --- |
| Library | `next-themes` |
| Provider | `components/theme/theme_provider.tsx` |
| Default | `system` — follows OS preference at launch |
| Strategy | `class` on `<html>` (pairs with `.dark` tokens in `app/globals.css`) |
| UI switcher | `components/theme/theme_toggle.tsx` |

Both providers are composed in `components/providers/app_providers.tsx` and mounted from `app/layout.tsx`.

## Manual test checklist

### Language

- [ ] Clear cookies, set browser language to French → first load shows French copy and `<html lang="fr">`.
- [ ] Clear cookies, set browser language to English → first load shows English copy.
- [ ] Use the language switcher → copy updates, URL stays `/`, cookie `locale` is set.
- [ ] Reload page → chosen language persists.

### Theme

- [ ] With OS in dark mode and no prior choice, app loads dark on first visit.
- [ ] With OS in light mode, app loads light on first visit.
- [ ] Theme toggle: Light / Dark / System each apply correctly.
- [ ] Reload page → theme choice persists (localStorage via `next-themes`).

### Combined

- [ ] Switch language and theme independently; both persist after reload.
- [ ] No flash of wrong theme on load (html uses `suppressHydrationWarning`).
