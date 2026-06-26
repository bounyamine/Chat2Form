# Form creation workflow

AI-assisted Google Form creation: prompt → clarify → plan → Google Form embed.

## Routes

| Route | Description |
| --- | --- |
| `/app/create/[sessionId]` | Full-screen split view (no sidebar): AI assistant left, plan/preview right, editable title + actions in top bar |
| `POST /api/forms/create` | Create session from prompt |
| `POST /api/forms/create/[id]/clarify` | Submit generic questions, enqueue plan job (Inngest) |
| `PATCH /api/forms/create/[id]` | Save plan edits |
| `POST /api/forms/create/[id]/regenerate-description` | Regenerate plan description with AI |
| `POST /api/forms/create/[id]/revise` | Classify intent (LLM) + chat reply, or return `classified` for revision; pass `executeRevision: true` to run the plan revision LLM call |
| `POST /api/forms/create/[id]/messages` | Append persisted assistant chat messages |
| `POST /api/forms/create/[id]/confirm` | Confirm plan, enqueue Google Form job (Inngest) |
| `GET /api/forms/create/[id]` | Poll session status + `jobProgress` |

Drive/Forms consent uses Better Auth `linkSocial` (redirect: `/api/auth/callback/google` only).

## Flow

1. User submits prompt on `/app` → session `clarifying`
2. Up to 3 generic questions (no AI); some skipped via keyword inference
3. `POST clarify` → status `planning` → Inngest + Gemini generates plan JSON
4. User edits plan → status `plan_ready`; chat history (prompt + clarify answers) stays visible
5. User can request plan changes in the assistant chat → LLM classifies intent → if revision: loader + second LLM call updates plan; if chat: short LLM reply only
6. `POST confirm` → checks Google scopes → status `generating` → Inngest creates form on Drive
7. UI shows live progress on a clean n8n-style workflow canvas (right panel); user-facing step labels only

## Environment

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Plan generation (Gemini Flash Lite by default) |
| `GEMINI_MODEL` | Optional override (default: `gemini-2.0-flash-lite`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Sign-in + Forms/Drive OAuth |
| Redirect URI | `…/api/auth/callback/google` only (Better Auth) |

Enable **Google Forms API** and **Google Drive API** in Google Cloud.

## Google scopes (incremental)

- Sign-in: openid, email, profile
- On confirm: `forms.body`, `drive.file` via `/api/google/connect`

## Token minimization

- 1 Gemini call per creation (plan only)
- Plan → Google Form via deterministic mapping (no second AI call)
- Generic clarify questions are i18n/static (no LLM)

## Database

`form_creation_session.chat_messages` (jsonb) stores assistant chat history: user revision requests, AI replies, and plan-ready notices. Survives page reload.

```bash
npm run db:push
```

## Manual test checklist

- [ ] Submit prompt on `/app` → lands on `/app/create/[id]`
- [ ] Answer clarify questions → plan generates (requires `GEMINI_API_KEY`)
- [ ] Edit plan (add/remove/modify questions)
- [ ] Confirm without Drive scopes → consent banner → authorize → retry
- [ ] Google Form embed appears on the right
- [ ] Form appears in `/app/forms` and recent sidebar
- [ ] FR/EN strings on creation page
