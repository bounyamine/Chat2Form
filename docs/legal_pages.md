# Legal & Company Pages

Static marketing pages for company and legal information. Content is fully localized (EN/FR) via i18n dictionaries — no URL locale prefix.

## Routes

| Path | Purpose |
| --- | --- |
| `/about` | Mission and product positioning |
| `/contact` | Email and support hours |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/legal` | Legal notices (publisher, hosting, IP) |

## Implementation

- Layout: `components/marketing/marketing_page_layout.tsx` (header + main + footer)
- Prose pages: `components/marketing/content_page.tsx`
- Contact: `components/marketing/contact_page_content.tsx`
- Section builder: `lib/marketing/content_sections.ts` (`section1Title`, `section1Body`, …)
- Copy: `lib/i18n/dictionaries/en.ts` and `fr.ts` under `about`, `contact`, `privacy`, `terms`, `legal`, `footer`

## Footer links

`landing_footer.tsx` groups links into Product, Company, and Legal columns.

## Manual verification

- [ ] Footer links open the correct pages in EN and FR.
- [ ] Each page has a unique `metaTitle` / `metaDescription`.
- [ ] Contact mailto uses `hello@chat2form.app`.
- [ ] Legal copy reviewed by a human before production launch.
