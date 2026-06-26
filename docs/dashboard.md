# Dashboard

Authenticated app shell with responsive inset sidebar, topbar, mock data pages, and organization-scoped access control.

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/app` | Member | Dashboard home — stats, AI creator, onboarding, activity sidebar |
| `/app/templates` | Member | Form templates from landing examples |
| `/app/drafts` | Member | In-progress creation sessions |
| `/app/forms` | Member | All forms table |
| `/app/analytics` | Member | Weekly response charts (Google API) |
| `/app/insights` | Member | AI trend analysis (Pro gate) |
| `/app/library` | Member | Shared form library (Business gate) |
| `/app/settings/organization` | Member | Members, roles, invitations |
| `/app/settings/billing` | Member | Plan, quota, upgrade |
| `/app/settings/integrations` | Member | Google connection + Sheets (Pro) |

## Sidebar structure

```
Header — org switcher (plan badge), Google status
├── Créer — New form CTA, Templates, In progress (badge)
├── Workspace — Dashboard, Forms, Analytics, AI insights (Pro), Library (Biz)
├── Paramètres — Organization, Billing, Integrations
Footer — compact upgrade link (free/starter), user menu. Quota, onboarding, FAQ, and Google status line removed from sidebar (available on dashboard and settings pages).
```

## Layout

```
SidebarProvider (muted canvas)
├── AppSidebar (inset, icon-collapsible on desktop, sheet on mobile)
│   ├── Header — logo, org name, org switcher
│   ├── Workspace nav — Dashboard, Forms, Analytics
│   ├── Settings nav — Organization
│   └── Footer — user menu
└── SidebarInset
    ├── DashboardTopbar — breadcrumbs, search placeholder, New form, theme
    └── Page content — PageContainer + PageHeader per route
```

### Key components

| Path | Purpose |
| --- | --- |
| `app/app/layout.tsx` | Server layout: session + org guard, renders `AppShell` |
| `components/dashboard/app_shell.tsx` | `SidebarProvider` + inset layout |
| `components/dashboard/app_sidebar.tsx` | Grouped nav, icon collapse, user footer |
| `components/dashboard/dashboard_topbar.tsx` | Breadcrumbs, actions, theme toggle |
| `components/dashboard/breadcrumb_nav.tsx` | Path-aware breadcrumbs |
| `components/dashboard/page_container.tsx` | `max-w-6xl` content wrapper |
| `components/dashboard/page_header.tsx` | Title, description, optional actions |
| `components/dashboard/sidebar_user_nav.tsx` | User avatar + account menu in sidebar |

### Homepage structure (`/app`)

Three-column layout on `xl+`:

1. **Main column** — greeting, KPI stat cards, AI creator, onboarding checklist
2. **Right sidebar** — live activity feed, 7-day response chart, recent forms (`DashboardRightSidebar`)
3. **Mobile** — floating button opens the right panel in a sheet

Left sidebar includes a **Pro upgrade card** above the user menu (links to `/#pricing`).

### Data sources

| Widget | Source |
| --- | --- |
| Active forms, draft count, AI quota | `lib/dashboard/queries.ts` → `form` table |
| Onboarding checklist | DB forms + members + invitations + `emailVerified` |
| Responses, completion rate, weekly chart, live activity | Google Forms Responses API (`forms.responses.readonly`) for published forms |
| Forms list & recent forms | Drizzle `form` table + live response counts |

## Security

| Layer | Mechanism |
| --- | --- |
| Proxy (`proxy.ts`) | Redirects unauthenticated users from `/app` and `/onboarding` |
| App layout | `requireSession` + redirect if no organizations |
| Settings layout | `requireOrganization` (validates active org membership) |
| `requireOrganization()` | Session + active org + DB membership check |
| `requireOrgRole(minRole)` | Role gate for admin/owner actions |
| Organization settings | UI hides invite/remove for `member` role |

All dashboard data is scoped by `organization.id`.

## Key files

| Path | Purpose |
| --- | --- |
| `lib/auth/app_context.ts` | `getAppContext`, `getAppContextWithMembers` helpers |
| `lib/dashboard/queries.ts` | Org-scoped dashboard stats and onboarding state |
| `lib/dashboard/home_data.ts` | Composes homepage server data |
| `lib/google/forms/responses.ts` | Google Forms response counts and recent activity |
| `lib/dashboard/response_stats.ts` | Aggregates response stats for dashboard widgets |
| `lib/forms/form_view.ts` | Shared form view types for dashboard UI |
| `components/dashboard/*` | Dashboard UI components |

## i18n

Keys live under `dictionary.dashboard` in `lib/i18n/dictionaries/en.ts` and `fr.ts`, including `dashboard.shell` (topbar) and `dashboard.nav.settingsGroup`.

## Manual test checklist

- [ ] Sign in and land on `/app` with inset sidebar visible
- [ ] Desktop: collapse sidebar to icons (`Ctrl/Cmd+B` or rail)
- [ ] Mobile: sidebar opens via hamburger trigger
- [ ] Home shows greeting, stat cards, AI creator, onboarding checklist, right sidebar
- [ ] Sidebar shows Pro upgrade card above user menu
- [ ] Topbar shows notifications bell and user menu
- [ ] Topbar breadcrumbs update per route
- [ ] “New form” links to `#create-form` on home
- [ ] Click suggestion chip — prompt fills AI textarea
- [ ] Navigate to Forms and Analytics — mock data renders
- [ ] Open Organization from sidebar — settings page loads
- [ ] User menu in sidebar footer — settings + sign out
- [ ] Theme toggle works in topbar
- [ ] Switch organization — forms/history change
- [ ] Sign out — `/app` redirects to sign-in
- [ ] Verify French strings (switch locale)

## Next steps

Wire topbar search to a command palette when needed. Cache Google response counts if dashboard load becomes slow with many forms.
