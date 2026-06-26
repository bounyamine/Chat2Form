# Design System

FormGo AI uses a token-based design system built on **Tailwind CSS 4**, **shadcn/ui (base-vega)**, and CSS custom properties in `app/globals.css`.

## Brand identity

Colors are derived from the product logo: blue (chat), green (validation), and warm yellow (Drive triangle).

| Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--brand` | Primary actions, links, highlights | Logo blue `oklch(0.55 0.2 255)` | Lighter blue `oklch(0.65 0.17 255)` |
| `--brand-muted` | Soft badges, selected states | Pale blue wash | Deep blue surface |
| `--google` | Google ecosystem cues (Drive, Forms) | Logo green `oklch(0.62 0.17 150)` | Brighter green |
| `--accent-warm` | Drive / accent highlights | Logo yellow `oklch(0.82 0.15 90)` | Muted gold |
| `--primary` | Maps to `--brand` for shadcn components | — | — |

Typography uses **Inter** (`--font-sans`) for body and headings. Radius default is `0.625rem` for a restrained, product-like feel.

## Principles

- **Flat surfaces** — no gradients, glows, or colored shadows on marketing sections.
- **Neutral backgrounds** — `background`, `card`, and `border` carry layout; brand color is used sparingly for emphasis.
- **Minimal motion** — no decorative animations; interactions stay functional.

## Utilities

| Class | Purpose |
| --- | --- |
| `.section-container` | Max-width `6xl`, responsive horizontal padding |

## Usage in components

- **Marketing sections:** wrap content in `SectionContainer` from `components/marketing/section_container.tsx`.
- **Primary CTA:** `Button` default variant (uses `--primary` / brand).
- **Google trust signals:** `text-google`, `bg-google/10` for icon badges.
- **Cards:** shadcn `Card` or `rounded-xl border border-border bg-card` pattern.

## Theming

Light/dark tokens are defined under `:root` and `.dark`. Theme switching is handled by `next-themes` (see `docs/i18n_and_theme.md`).

When adding new surfaces, prefer existing semantic tokens (`background`, `foreground`, `muted`, `border`) before introducing one-off colors.

## Dashboard app shell

Inside `/app`, the shell uses a **muted canvas** (`bg-muted/40`) with an **inset sidebar** and **rounded main panel** (`SidebarInset`). Cards use `rounded-xl border shadow-sm` for light depth without gradients.

| Pattern | Usage |
| --- | --- |
| `PageContainer` | `max-w-6xl` wrapper for all dashboard pages |
| `PageHeader` | Title + description + optional actions |
| Active nav | `bg-brand-muted text-brand` on sidebar items |
| Homepage | Greeting → stat cards → AI creator → onboarding; right sidebar for activity |

See `docs/dashboard.md` for layout diagram and component map.

## Manual verification

- [ ] Brand buttons meet contrast on `--brand-foreground`.
- [ ] Google green accents remain readable on muted backgrounds in both themes.
- [ ] Hero and header render cleanly without gradients in light and dark mode.
