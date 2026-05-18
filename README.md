# Adapta — AI-powered adaptive learning

Adaptive quizzes that get smarter as the student does. Powered by OpenAI for
question generation and live tutor explanations.

## Stack

- **TanStack Start** (React + Vite, file-based routing, type-safe server functions)
- **Tailwind CSS v4** with a custom oklch design system + dark mode
- **OpenAI** (`gpt-4o-mini` by default) — called only from server functions, never the browser
- **Prisma + PostgreSQL** schema included (`prisma/schema.prisma` and `db/schema.sql`)
- **Recharts** for analytics

## Local development

```bash
bun install
cp .env.example .env   # fill in OPENAI_API_KEY + DATABASE_URL
bun dev
```

Open http://localhost:5173.

## Environment variables

| Name              | Required | Notes                                          |
| ----------------- | -------- | ---------------------------------------------- |
| `OPENAI_API_KEY`  | yes      | Server-only. Used by `src/lib/openai.server.ts`. |
| `DATABASE_URL`    | yes\*    | Postgres connection string. \*required when DB writes are wired in. |
| `OPENAI_MODEL`    | no       | Defaults to `gpt-4o-mini`.                     |

The key never reaches the browser — all AI calls go through
`createServerFn` handlers in `src/lib/quiz.functions.ts`.

## Database

```bash
# Option A — Prisma
npx prisma migrate dev

# Option B — raw SQL
psql "$DATABASE_URL" -f db/schema.sql
```

Tables: `students`, `questions`, `quiz_attempts`, `analytics`.

## Project structure

```
src/
  routes/
    __root.tsx        # shell + theme provider
    index.tsx         # landing
    login.tsx         # demo session (swap for real auth)
    dashboard.tsx     # student analytics
    quiz.tsx          # adaptive quiz UI
  lib/
    quiz.functions.ts # server fns: generateQuestion, explainAnswer
    quiz-engine.ts    # pure adaptive logic (difficulty, streaks, weak concepts)
    openai.server.ts  # server-only OpenAI client
    session.ts        # localStorage session
    theme.tsx         # dark/light toggle
  components/
    Nav.tsx
prisma/schema.prisma
db/schema.sql
```

## Adaptive engine

In `src/lib/quiz-engine.ts`:

- Start at difficulty 2/5.
- Two correct answers in a row → difficulty +1.
- Two wrong answers in a row → difficulty −1.
- Every attempt is logged with its concept and misconception tag.
- `weakConcepts()` ranks concepts by wrong-rate and feeds them back into
  the next question prompt, so the AI re-teaches what the student missed.

## Deploying

This project is built on Lovable's runtime (TanStack Start on Cloudflare-style
edge). Click **Publish** in the Lovable editor — server functions, secrets,
and static assets are deployed in one step.

> Note: this is not a Next.js project, so it does not deploy to Vercel as-is.
> The adaptive engine, server functions, and Prisma schema are portable —
> port the routes to Next.js App Router if Vercel is a hard requirement.

## Roadmap

- Teacher dashboard (upload questions, tag misconceptions, view per-student analytics)
- Persisting attempts to Postgres via the Prisma schema
- Real auth (Lovable Cloud, NextAuth, or Clerk)
