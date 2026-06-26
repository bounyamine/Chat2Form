# FormGo AI — Agent Guidelines

Instructions for AI agents working in this repository. Follow these rules before writing or modifying code.

## Before You Execute

Always read project context **before** writing or changing code:

1. **This file** — `AGENTS.md` (stack, conventions, workflow)
2. **`docs/README.md`** — index of persistent knowledge files for this repo
3. **Task-specific docs** — any file under `docs/` that applies to the feature or area you are working on

If a relevant doc does not exist yet, create it as part of the task (see [Persistent Knowledge](#persistent-knowledge)).

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4, shadcn/ui |
| Language | TypeScript |

## Commands

```bash
npm run dev      # local development
npm run build    # production build
npm run lint     # ESLint
```

<!-- BEGIN:nextjs-agent-rules -->
## Next.js

This is **not** the Next.js version in most training data. APIs, conventions, and file structure may differ.

Before implementing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` and follow any deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:file-folders-structure -->
## Code Conventions

### Naming

- **Files and folders:** `snake_case` (e.g. `form_builder.tsx`, `use_mobile.ts`)
- **Variables and functions:** `camelCase`

### Structure

- Keep components and modules small. Split large files into focused, reusable pieces.
- Prefer composition over monolithic page or lib files.
- UI primitives live in `components/ui/` (shadcn). Feature-specific UI belongs outside that folder.

### Rendering & SEO

- Default to **Server Components** for pages and data-heavy UI.
- Optimize every page for SEO: metadata, semantic HTML, and server-side rendering where appropriate.
- Use Client Components only when interactivity or browser APIs require them.

### Feature Delivery

For each new feature, include:

1. **Documentation** — add or update a file under `docs/` describing behavior and usage.
2. **Automated tests** — add test files covering core logic and flows.
3. **Manual test notes** — add brief steps in the feature doc or test file for human verification.

### Persistent Knowledge

Anything that should be reused in future sessions **must live in a file**, not only in chat history.

**Write to `docs/` when you learn or define:**

- Architecture or folder-layout decisions
- Environment variables, setup steps, or deployment notes
- API contracts, data models, or integration details
- Conventions specific to a feature or domain
- Troubleshooting fixes that took non-obvious investigation

**Workflow:**

1. **Before executing** — read `docs/README.md` and any linked doc for your task area.
2. **While working** — if you rely on undocumented project knowledge, add or update the relevant `docs/` file immediately.
3. **After finishing** — register new or updated docs in `docs/README.md` so the next agent can find them.

Use `snake_case` filenames (e.g. `docs/form_builder.md`, `docs/env_setup.md`).
<!-- END:file-folders-structure -->
