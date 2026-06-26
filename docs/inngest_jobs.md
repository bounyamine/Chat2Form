# Inngest background jobs

Long-running form creation tasks (AI plan generation, Google Form creation) run through **Inngest** with **Realtime** progress updates in the UI.

## Architecture

| Event | Function | Steps |
| --- | --- | --- |
| `form/plan.requested` | `form-plan-generate` | load → prepare prompt → Gemini → parse → save |
| `form/google.requested` | `form-google-create` | load → Google OAuth → create form → batch questions → save record |

API routes update DB status, emit an Inngest event, and return immediately. The client receives step updates via:

1. **Inngest Realtime** — WebSocket channel `form-creation:{sessionId}`, topic `progress`
2. **Fast poll fallback** — `GET /api/forms/create/[id]` every 800 ms (reads `job_progress` in DB)

## Local setup

1. Add to `.env.local`:
   ```
   INNGEST_DEV=1
   ```
2. Terminal 1: `npm run dev`
3. Terminal 2: `npm run inngest:dev`
4. Open http://localhost:8288 for the Inngest Dev Server

## Production (Vercel)

1. Create an app at [app.inngest.com](https://app.inngest.com)
2. Sync functions from `/api/inngest`
3. Set env vars:
   - `INNGEST_EVENT_KEY`
   - `INNGEST_SIGNING_KEY`
4. Set `maxDuration = 300` on `/api/inngest` (already configured)

## Performance choices

- **Google Forms**: questions added in batches of 50 via a single `batchUpdate` per chunk (was 1 API call per question)
- **Form shell**: title + description set in the initial `forms.create` call
- **Concurrency**: 1 job per session (`event.data.sessionId`)
- **Idempotency**: same session cannot run duplicate plan/generate jobs

## Database

`form_creation_session.job_progress` (jsonb) stores the latest step for poll fallback and page refresh.

Run migration after schema change:

```bash
npm run db:generate
npm run db:push
```

## Manual test checklist

- [ ] `npm run inngest:dev` + `npm run dev` running
- [ ] Submit clarify → progress steps appear in real time (planning phase)
- [ ] Confirm plan → progress shows Google steps + question counter
- [ ] Refresh page mid-job → progress restored from DB poll
- [ ] Failed job → retry re-triggers Inngest event
- [ ] Inngest Dev Server shows function runs at localhost:8288
