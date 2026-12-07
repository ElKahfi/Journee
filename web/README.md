# Journee web app

The product spec is in [`../docs/APP_SPEC.md`](../docs/APP_SPEC.md). This folder is the code: a working demo of every screen in that spec.

## Run it

```bash
open -a Docker              # Docker Desktop must be running (local database)
docker compose up -d        # start local Postgres (port 5433)
cp .env.example .env        # first time only, then set AUTH_SECRET
npx prisma migrate dev      # create/update tables
npx prisma db seed          # load content + demo accounts (RESETS demo data)
npm run db:market           # (re)load role levels, pay benchmarks, skill demand, lesson tags; keeps user data
npm run dev                 # http://localhost:3000 (use `npm run dev -- -p 3100` if 3000 is taken)
```

## Demo accounts (local test data, created by `prisma/seed.ts`)

| Role | Email | Password | What it shows |
|---|---|---|---|
| Learner | `demo@journee.id` | `journee123` | Progress matching the Figma skill map: Data Literacy verified, Statistics 67%, SQL 20% |
| Reviewer | `reviewer@journee.id` | `journee123` | Review queue with one pending project |

Run `npx prisma db seed` before a demo to reset both accounts to this starting state.

## Suggested demo script (about 8 minutes)

1. **Landing → Explore Path → Data Analyst career page.** What the job really involves.
2. **Register a new account → onboarding → Initial Career Assessment** (18 questions) **→ result**: starting stage, readiness, strongest area and biggest gap, one recommended next step.
3. **Sign in as the demo learner → Skill Lab.** The skill map: ring = lessons done, colour = status, gold = recommended path. Click a locked node to show why it's locked.
4. **Statistics Basics → finish the last lesson** (knowledge check, Mark as complete) **→ Take Skill Test → pass.** The node turns green, readiness goes up, Data Visualization unlocks.
5. **Roadmap.** Stage 2 of 7, milestones, "This week".
6. **Profile.** Skill badges, readiness broken into Knowledge / Ability / Evidence, evidence list.
7. **Sign in as the reviewer → Accept the coffee-shop project.** Back as the learner: Spreadsheet Analysis is now verified by evidence.

## Stack

| Part | Tool | Responsible for |
|---|---|---|
| Screens + backend | Next.js 15 (App Router, Server Actions) | Pages, and server code that applies the rules in APP_SPEC §7 |
| Styling | Tailwind CSS 4 | Design tokens in `src/app/globals.css` |
| Database access | Prisma 6 | `prisma/schema.prisma` = APP_SPEC §9 |
| Database | Postgres 16 (Docker locally; Neon in production, not set up) | All records |
| Hosting | Vercel (not set up) | |

## Where things are

```text
src/app/                 routes (one folder per URL)
src/app/actions/         server actions: auth, onboarding, assessment, lessons, tests, evidence, settings,
                         claims (On paper + target level), cv, counselor
src/lib/progress.ts      ALL derived logic: skill status, readiness per role level, recommended path, roadmap stage
src/ai/                  provider interface (provider.ts), CV reader (cv.ts), counselor (counselor.ts + counselor-scope.md)
src/content/market/      loads data/ into the database (role levels, demand, lesson tags)
data/benchmarks/         pay benchmarks per role level, with sources and dates (never invent figures)
data/demand/             which skills each role level needs, market-backed or assumption, with sources
storage/                 encrypted CV files (git-ignored, never served)
src/lib/auth.ts          signed-cookie sessions
src/content/             careers, career details, Data Analyst skills/lessons/tests/assessment (Bahasa Indonesia)
src/components/          shell, skill map, question runner, UI kit
prisma/                  schema, migrations, seed
```

**Key design rule:** status, %, readiness, stage and the recommended path are never stored. They are computed from raw records (claims, test attempts, evidence, lesson progress, assessment) in `src/lib/progress.ts`, so they can't go stale.

**Product rule (D14–D16):** Skill Lab proves, Course teaches. A skill is *On paper* when claimed (CV, self, counselor) and *Verified* only by a passed test or accepted evidence. Nothing is locked. Readiness is measured against a target role level and always shows Verified and On paper apart.

## Demo simplifications (not production-ready yet)

- **Google sign-in**: the button is shown but disabled (needs Google OAuth credentials).
- **Password reset**: shows the confirmation message, but sends no email (needs an email provider).
- **Evidence upload**: links only, no file upload (needs file storage).
- **Language toggle**: UI is English; the Indonesian UI option is saved but not translated yet.
- **Reminders**: setting shown, not active.
- **Retake cooldown**: spec says 60 minutes; local `.env` sets `RETAKE_COOLDOWN_MINUTES=1` for demos.
- **Practical tests** (SQL, cleaning, charts) are scenario-based multiple choice, not a live SQL editor.
- **Other 7 careers**: info pages only, "Coming soon".
- **Not deployed**: runs locally only. Next step is Neon + Vercel.
- **AI provider**: development uses the local Claude Code CLI (`AI_PROVIDER=claude-code`), which bills the developer's own Claude account. Production uses the Claude API (`AI_PROVIDER=anthropic`, official `@anthropic-ai/sdk`, needs `ANTHROPIC_API_KEY`). Each call logs its cost, computed from token usage.
- **Market data**: first version, from search-result summaries. Verify each source page before relying on it.
