# Landing Page

Conversion-focused homepage at `/`. Editorial layout — no fake social proof or testimonial blocks.

## Structure

| Section | Component | Purpose |
| --- | --- | --- |
| Header | `landing_header.tsx` | Logo, nav (incl. FAQ), locale FR/EN flags, auth-aware CTA |
| Hero | `hero_section.tsx` | Headline + functional prompt form → sign-in or `/app/create` |
| How it works | `how_it_works_section.tsx` | Numbered vertical timeline |
| Product | `product_section.tsx` | Feature grid, audience personas, clickable example prompts |
| Pricing | `pricing_section.tsx` | Four-plan comparison (Free / Starter / Pro / Business) |
| FAQ | `faq_section.tsx` | Native `<details>` list (8 items) |
| Final CTA | `final_cta_section.tsx` | Repeated prompt form (`#get-started`) |
| Footer | `landing_footer.tsx` | Tagline + links |

## Prompt → creation flow

1. Visitor submits prompt in hero or final CTA.
2. If **not signed in**: prompt saved to `sessionStorage` (`chat2form_pending_prompt`), redirect to `/sign-in?callbackUrl=/app`.
3. After sign-in, `PendingPromptHandler` on `/app` consumes the prompt and POSTs `/api/forms/create`, then redirects to `/app/create/[id]`.
4. If **signed in**: POST `/api/forms/create` immediately from the landing form.

Shared helpers: `lib/marketing/pending_prompt.ts`, `lib/marketing/start_form_from_prompt.ts`.

## Header auth states

| State | Primary CTA |
| --- | --- |
| Guest | **Commencer** / **Get started** → `/sign-in?callbackUrl=/app` |
| Signed in | **Tableau de bord** / **Dashboard** → `/app` |

## Hero illustration

Local image: `public/marketing/hero_product_mock.jpg`. Badge shows `~30s` generation time.

## i18n keys

`meta`, `nav`, `hero`, `preview`, `howItWorks`, `product`, `pricing`, `faq`, `finalCta`, `footer`.

## Manual test checklist

- [ ] Hero reads naturally in FR and EN; grid background, no heavy chrome.
- [ ] Hero CTA creates form when signed in; stores prompt + sign-in when guest.
- [ ] Example prompts in product section pre-fill and trigger same flow.
- [ ] Pricing: 4 columns on xl, Starter highlighted; Business → `/contact`.
- [ ] FAQ `<details>` open/close without JS (8 items).
- [ ] Header shows Dashboard when session exists.
- [ ] Language switcher shows FR/EN flag + code.
- [ ] Light/dark themes stay restrained.
