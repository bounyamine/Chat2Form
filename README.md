# FormGo AI

AI-assisted Google Form creation for teams. Describe what you need in plain language, refine a structured plan with an assistant, and publish a real Google Form to Drive — with organization workspaces, analytics, and bilingual (EN/FR) support.

## Features

- **AI form creation** — Prompt → clarify → plan → confirm → Google Form embed
- **Google integration** — OAuth sign-in, Forms API, Drive API, response analytics
- **Multi-tenant workspaces** — Organizations with owner / admin / member roles and invitations
- **Background jobs** — Inngest for long-running plan generation and form creation with realtime progress
- **Dashboard** — Stats, drafts, templates, forms list, analytics, billing, and integrations
- **Marketing site** — Landing page, pricing, FAQ, and legal pages
- **i18n & theme** — English and French (no URL prefix), light / dark / system themes

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | React 19, Tailwind CSS 4, [shadcn/ui](https://ui.shadcn.com) |
| Language | TypeScript |
| Auth | [Better Auth](https://www.better-auth.com/) + Google OAuth |
| Database | [Neon](https://neon.tech) PostgreSQL + [Drizzle ORM](https://orm.drizzle.team) |
| AI | Google Gemini (plan generation) |
| Jobs | [Inngest](https://www.inngest.com) (background tasks + Realtime) |
| Google APIs | Forms, Drive, Responses |

## Prerequisites

- Node.js 20+
- npm
- A [Neon](https://neon.tech) PostgreSQL database
- Google Cloud OAuth credentials (Forms + Drive APIs enabled)
- A [Gemini API key](https://aistudio.google.com/apikey)
- [Inngest Dev Server](https://www.inngest.com/docs/local-development) for local background jobs

## Quick start

### 1. Clone and install

```bash
git clone <repository-url>
cd form-go
npm install
```

### 2. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Min 32 chars — generate with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Yes | App base URL (`http://localhost:3000` in dev) |
| `GOOGLE_CLIENT_ID` | Yes | Google Cloud OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google Cloud OAuth client secret |
| `GEMINI_API_KEY` | Yes | Gemini API key for plan generation |
| `GEMINI_MODEL` | No | Override model (default: `gemini-2.0-flash-lite`) |
| `INNGEST_DEV` | Dev | Set to `1` for local Inngest Dev Server |
| `INNGEST_EVENT_KEY` | Prod | From [Inngest dashboard](https://app.inngest.com) |
| `INNGEST_SIGNING_KEY` | Prod | From Inngest dashboard |

### 3. Google OAuth setup

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Create **OAuth 2.0** credentials (Web application)
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. For production, add `https://your-domain.com/api/auth/callback/google`
5. Enable **Google Forms API** and **Google Drive API**
6. On the OAuth consent screen, add scopes:
   - `…/auth/forms.body`
   - `…/auth/drive.file`
7. While the app is in **Testing**, add your Google account under **Test users**

Drive/Forms access uses Better Auth `linkSocial` with the same redirect URI as sign-in.

### 4. Database

```bash
# Apply migrations to Neon
npm run db:migrate
```

If you see `Failed query` or `fetch failed` on session load:

1. Run `npm run db:migrate`
2. Remove `channel_binding=require` from `DATABASE_URL` (incompatible with Neon HTTP driver locally)
3. Restart the dev server

After auth plugin changes:

```bash
npm run auth:generate   # Regenerate Drizzle schema from Better Auth
npm run db:generate     # Create SQL migration
npm run db:migrate      # Apply migration
```

### 5. Run locally

**Terminal 1** — Next.js dev server:

```bash
npm run dev
```

**Terminal 2** — Inngest Dev Server (required for form creation jobs):

```bash
npm run inngest:dev
```

Open [http://localhost:3000](http://localhost:3000) for the app and [http://localhost:8288](http://localhost:8288) for the Inngest Dev Server UI.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle SQL migrations |
| `npm run db:migrate` | Apply migrations to Neon |
| `npm run db:push` | Push schema directly (dev prototyping) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run auth:generate` | Regenerate auth schema from Better Auth config |
| `npm run inngest:dev` | Start Inngest Dev Server |

## Project structure

```
form-go/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/                # REST API (auth, forms, inngest)
│   ├── app/                # Authenticated dashboard (/app/*)
│   ├── onboarding/         # Organization onboarding
│   ├── sign-in/            # Google sign-in
│   └── page.tsx            # Marketing landing page
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── dashboard/          # App shell, sidebar, topbar
│   ├── form_creation/      # AI creation workflow UI
│   ├── marketing/          # Landing and legal page sections
│   ├── auth/               # Sign-in, org, invitations
│   ├── locale/             # Language switcher and provider
│   └── theme/              # Theme toggle and provider
├── lib/
│   ├── auth/               # Better Auth config, session, org helpers
│   ├── db/                 # Drizzle client and schema
│   ├── forms/              # Form creation sessions, plans, queries
│   ├── google/             # Google Forms/Drive/OAuth helpers
│   ├── inngest/            # Background job functions
│   ├── ai/                 # Gemini client and plan generation
│   ├── dashboard/          # Dashboard data queries
│   ├── i18n/               # Locales, dictionaries, helpers
│   └── marketing/          # Landing page helpers
├── docs/                   # Detailed feature documentation
├── drizzle/                # SQL migrations
├── proxy.ts                # Route protection and locale cookie
└── drizzle.config.ts       # Drizzle Kit configuration
```

## Routes overview

### Public

| Route | Description |
| --- | --- |
| `/` | Marketing landing page |
| `/sign-in` | Google sign-in |
| `/about` | About page |
| `/contact` | Contact page |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/legal` | Legal notices |

### Authenticated (`/app`)

| Route | Description |
| --- | --- |
| `/app` | Dashboard — stats, AI creator, activity sidebar |
| `/app/create/[sessionId]` | Full-screen form creation workflow |
| `/app/forms` | Forms list |
| `/app/forms/[id]` | Form detail |
| `/app/drafts` | In-progress creation sessions |
| `/app/templates` | Form templates |
| `/app/analytics` | Response charts |
| `/app/insights` | AI trend analysis (Pro) |
| `/app/library` | Shared form library (Business) |
| `/app/settings/organization` | Members and invitations |
| `/app/settings/billing` | Plan and quota |
| `/app/settings/integrations` | Google connection |

### Onboarding & invites

| Route | Description |
| --- | --- |
| `/onboarding/organization` | Create first workspace |
| `/invite/[invitationId]` | Accept organization invitation |

## Form creation workflow

1. User submits a prompt on `/app` or the landing page → session status `clarifying`
2. Up to 3 generic clarification questions (some skipped via keyword inference)
3. `POST /api/forms/create/[id]/clarify` → status `planning` → Inngest + Gemini generates plan JSON
4. User edits the plan → status `plan_ready`; chat history persists across reloads
5. User can request changes via assistant chat → LLM classifies intent → revision or reply
6. `POST /api/forms/create/[id]/confirm` → checks Google scopes → status `generating` → Inngest creates the form on Drive
7. UI shows live progress via Inngest Realtime and poll fallback

### API routes

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/forms/create` | Create session from prompt |
| `GET` | `/api/forms/create/[id]` | Poll session status + job progress |
| `POST` | `/api/forms/create/[id]/clarify` | Submit answers, enqueue plan job |
| `PATCH` | `/api/forms/create/[id]` | Save plan edits |
| `POST` | `/api/forms/create/[id]/confirm` | Confirm plan, enqueue Google Form job |
| `POST` | `/api/forms/create/[id]/revise` | Classify intent and revise plan or chat |
| `POST` | `/api/forms/create/[id]/messages` | Append chat messages |
| `POST` | `/api/forms/create/[id]/regenerate-description` | Regenerate plan description with AI |

## Background jobs (Inngest)

| Event | Function | Purpose |
| --- | --- | --- |
| `form/plan.requested` | `form-plan-generate` | Gemini plan generation |
| `form/google.requested` | `form-google-create` | Create Google Form on Drive |

Progress updates flow through:

1. **Inngest Realtime** — WebSocket channel `form-creation:{sessionId}`, topic `progress`
2. **Poll fallback** — `GET /api/forms/create/[id]` every 800 ms (reads `job_progress` in DB)

## Authentication & organizations

- **Sign-in:** Google OAuth only via Better Auth
- **Organizations:** Multi-tenant workspaces with `owner`, `admin`, and `member` roles
- **Route protection:** `proxy.ts` guards `/app` and `/onboarding`; server layouts validate session and org membership
- **Invitations:** Owner/admin invites by email; invitee accepts at `/invite/[invitationId]`

## Internationalization & theme

- **Locales:** English (`en`) and French (`fr`) — no `/en` or `/fr` URL prefix
- **Detection:** `Accept-Language` on first visit; persisted in `locale` cookie
- **Theme:** Light, dark, or system via `next-themes`
- **Switchers:** Language and theme toggles in header and dashboard topbar

## Code conventions

- **Files and folders:** `snake_case` (e.g. `form_builder.tsx`)
- **Variables and functions:** `camelCase`
- **Components:** Server Components by default; Client Components only when needed
- **UI primitives:** `components/ui/` (shadcn); feature UI lives outside that folder

See [`AGENTS.md`](./AGENTS.md) for full agent and contributor guidelines.

## Deployment (Vercel)

1. Push to a Git repository and import into [Vercel](https://vercel.com)
2. Set all production environment variables (see table above)
3. Set `BETTER_AUTH_URL` to your production domain
4. Add production Google OAuth redirect URI
5. Create an [Inngest](https://app.inngest.com) app and sync functions from `/api/inngest`
6. Set `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` (remove `INNGEST_DEV`)
7. Run `npm run db:migrate` against your production database

```bash
npm run build   # Verify production build locally before deploying
```

## Documentation

Detailed docs live in [`docs/`](./docs/README.md):

| Doc | Topic |
| --- | --- |
| [`docs/auth.md`](./docs/auth.md) | Better Auth, Google OAuth, organizations |
| [`docs/form_creation_workflow.md`](./docs/form_creation_workflow.md) | AI creation flow and API |
| [`docs/inngest_jobs.md`](./docs/inngest_jobs.md) | Background jobs and Realtime progress |
| [`docs/dashboard.md`](./docs/dashboard.md) | App shell, sidebar, dashboard pages |
| [`docs/landing_page.md`](./docs/landing_page.md) | Homepage sections and prompt flow |
| [`docs/i18n_and_theme.md`](./docs/i18n_and_theme.md) | Locales and theming |
| [`docs/design_system.md`](./docs/design_system.md) | Brand tokens and UI conventions |
| [`docs/legal_pages.md`](./docs/legal_pages.md) | About, contact, privacy, terms |

## Troubleshooting

| Issue | Fix |
| --- | --- |
| Session load fails / `fetch failed` | Run `npm run db:migrate`; remove `channel_binding=require` from `DATABASE_URL` |
| Plan generation never starts | Ensure `npm run inngest:dev` is running and `INNGEST_DEV=1` is set |
| Google Form creation fails | Confirm Forms + Drive APIs enabled; authorize scopes on confirm |
| Form creation stuck | Check Inngest Dev Server at localhost:8288 for function errors |
| Wrong language on first visit | Clear cookies; locale is set from `Accept-Language` header |

## License

Private — all rights reserved.
