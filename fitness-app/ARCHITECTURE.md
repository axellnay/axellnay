# Architecture

## Stack

- **Framework**: Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4.
- **Database**: PostgreSQL, accessed through Prisma ORM 7 (`@prisma/adapter-pg` driver adapter — Prisma 7 no longer takes the connection string from `schema.prisma`, it's passed to the `PrismaClient` constructor, see `src/lib/prisma.ts`).
- **Auth**: custom email/password, `bcryptjs` password hashing, opaque session tokens stored in a `AuthSession` DB table and referenced from an `httpOnly` cookie (database sessions, not JWT — see "Auth" below for why).
- **Charts**: Recharts (weight evolution, per-exercise load progression).
- **Photo storage**: local disk under `UPLOADS_DIR` for local dev, or Vercel Blob (private access) on serverless hosts — either way served through an authenticated Route Handler, never a public static URL — see "Photo storage".

## Data model

The full source of truth is `prisma/schema.prisma`. Summary of the entities and why they're shaped this way:

### Accounts

- `User` — email/password + `role` (`USER` | `ADMIN`). The admin flag is a plain column, not a separate table: this app has a handful of users (you, your girlfriend, your father-in-law...), not an org hierarchy.
- `AuthSession` — one row per logged-in session. The cookie only ever holds this row's `id`; deleting the row kills the session immediately (unlike a signed JWT, which stays valid until it expires no matter what). Cheap at this scale and lets a user (or the admin, later) revoke sessions.
- `Profile` — one-to-one with `User`. Every field from the onboarding form in the spec (age/sex/height/weight, goal, priority muscle groups, training frequency/duration, equipment access, experience level, allergies, diet preferences, cooking constraints) is a column here. This is the only input to the program generator.

### Generated programs

- `NutritionProgram` / `MealSuggestion` and `WorkoutProgram` / `WorkoutProgramDay` / `WorkoutProgramExercise` are **generated, versioned snapshots**, not live-computed values. Regenerating a program (e.g. after editing your profile) inserts new rows and flips `isActive` on the old ones instead of overwriting them — so "what was I told to eat/train in March" stays answerable for free, and the admin summary view can show history.
- `Exercise` is a shared catalog table (not owned by any one user) that both the generator and free-form workout logging pull from. It carries `muscleGroups`, a minimum `equipment` tier, and a minimum `experienceLevel`, which is what the generator filters/sorts on.

### Tracking (private per user)

- `WorkoutLog` → `WorkoutLogExercise` → `WorkoutSet` mirrors how a session is actually performed (date, exercises, and every set's reps/weight), separate from the *planned* `WorkoutProgram*` tables. A log can optionally reference the plan day it fulfills (`programDayId`) but doesn't have to — free-form logging is always allowed. Per-exercise progression charts are just "all `WorkoutSet` rows for this user+exercise, ordered by date".
- `BodyWeightLog`, `ProgressPhoto`, `FoodLog` are straightforward date-stamped, per-user tables. Every one of them carries `userId` with a foreign key and every query in the app filters by the signed-in user's id — that's the entire privacy model (see "Authorization").
- `ProgressPhoto.storagePath` is a relative path, never a public URL — photos are only ever served through an auth-checked route.

### Why Postgres enums/arrays instead of free strings

Since we're running against real Postgres (not SQLite), the schema uses native enums (`Goal`, `EquipmentAccess`, ...) and native array columns (`String[]`, `MuscleGroup[]`) instead of stringly-typed fields. That keeps invalid values out of the database instead of only out of the UI, and keeps things like "priority muscle groups" or "allergies" as simple multi-select columns instead of extra join tables, which would be overkill at this scale (a handful of users, not a multi-tenant catalog).

## TDEE / macro / program generation (Functionality 2)

Pure functions in `src/lib/generator/`, no I/O:

- `tdee.ts` — Mifflin-St Jeor BMR from sex/weight/height/age, multiplied by an activity factor derived from `dailyActivityLevel` **and** `sessionsPerWeek` (training itself adds to daily activity). Target calories come from the goal: ~17.5% deficit for weight loss, ~10% surplus for muscle gain, ~8% deficit for recomposition (favors fat loss while a high-protein target defends muscle), 0% for maintenance. Protein is set at 2.0 g/kg for weight-loss/recomposition (protects muscle in a deficit) and 1.8 g/kg for muscle-gain/maintenance; fat at 27.5% of target calories; carbs fill the remainder, floored at 0.
- `meal-plan.ts` — filters a small curated meal library (`meal-library.ts`) by `dietaryPreference` and `allergies`/`dislikedFoods`, then by whether it fits the macro targets and cooking-time/batch constraints, and assembles breakfast/lunch/dinner/snack suggestions.
- `workout-plan.ts` — chooses a `SplitType` from `sessionsPerWeek` (1-3 → `FULL_BODY`, 4-5 → `UPPER_LOWER`, 6+ → `PUSH_PULL_LEGS`, matching the spec's examples), then for each day filters `Exercise` by the user's `equipmentAccess` tier and `experienceLevel`, and **orders exercises so the user's `priorityMuscleGroups` come first** in the session (e.g. hip thrust/squat/RDL before anything else if "glutes" is prioritized). Sets/reps/rest come from a lookup table keyed by goal × experience.

Both generators are called from one Server Action (`regenerateProgram`) so a profile edit always produces a consistent nutrition+workout pair.

## Auth

Custom rather than an auth library, per the brief ("système de comptes simple"). Following the Next.js team's own guidance (bundled in `node_modules/next/dist/docs/01-app/02-guides/authentication.md`):

- Passwords hashed with `bcryptjs`; never stored or logged in plaintext.
- Login creates an `AuthSession` row and sets a single `httpOnly`, `Secure` (in production), `SameSite=Lax` cookie holding only the session id — no user data in the cookie.
- `src/lib/dal.ts` centralizes the "who is logged in" check (`requireUser()` / `requireAdmin()`) via `React.cache`, used at the top of every Server Action, Route Handler and data-fetching Server Component. `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`) does a cheap cookie-presence redirect for UX, but is **not** the security boundary — every server action re-checks ownership itself, per Next's own security guidance, since Proxy matchers are easy to get wrong and Server Actions are independently reachable POST endpoints.
- Every private-data query is scoped with `where: { userId: session.userId }` (or the resource is looked up by `{ id, userId }` together) rather than fetched by id and checked after — so a typo can't leak another user's row.

## Photo storage

`src/lib/storage.ts` has two backends behind one `savePhoto`/`readPhoto`/`deletePhotoFile` interface, selected by whether `BLOB_READ_WRITE_TOKEN` is set:

- **Local disk** (default, no env var needed) — files go to `UPLOADS_DIR/<userId>/<uuid>.<ext>`, never under `public/`. Fine for local dev, but a non-starter on serverless hosts whose filesystem is ephemeral (a photo written during one request may simply not exist for the next).
- **Vercel Blob, `access: 'private'`** (when deployed on Vercel with a Blob store linked) — same guarantee, backed by real object storage instead of a local volume.

Either way, photos are never served from a public URL directly. They're only readable through `GET /api/photos/[id]`, a Route Handler that loads the `ProgressPhoto` row, checks `row.userId === session.userId` (`session.role === 'ADMIN'` is deliberately **not** enough — see Functionality 7 below), and streams the file server-side. This satisfies "jamais visibles par les autres utilisateurs" regardless of which storage backend is active.

Uploads are also compressed client-side (`src/lib/client/compress-image.ts`, resized to ≤1600px + re-encoded JPEG) before they ever reach the server — phone camera photos routinely exceed serverless platforms' request-body limits (Vercel: 4.5MB), and this sidesteps that regardless of host.

## Multi-account privacy (Functionality 7)

- Every tracking table (`WorkoutLog`, `BodyWeightLog`, `ProgressPhoto`, `FoodLog`) is scoped to `userId` and every read/write goes through `requireUser()` first — there is no query path that takes a bare resource id from the client without also checking ownership.
- The admin view (`/admin`) is intentionally built on top of `NutritionProgram`/`WorkoutProgram` only — it lists users and their *generated* programs (and lets the admin regenerate/adjust targets) but its queries never touch `WorkoutLog`, `BodyWeightLog`, `ProgressPhoto`, or `FoodLog`. That boundary is enforced in `src/actions/admin.ts`, not just hidden in the UI, so there's no admin API route that could leak private tracking data even if called directly.

## Directory layout

```
fitness-app/
  prisma/schema.prisma       # source of truth for the data model
  src/
    app/                     # routes (App Router)
    actions/                 # 'use server' Server Actions, one file per feature
    lib/
      prisma.ts              # PrismaClient singleton (driver adapter)
      dal.ts                 # requireUser()/requireAdmin(), password + session helpers
      generator/              # tdee.ts, meal-plan.ts, workout-plan.ts, exercise catalog + seed
      storage.ts              # local photo storage (swappable)
      validation/              # zod schemas shared by forms and actions
    components/               # UI
    proxy.ts                  # optimistic auth redirect (Next 16 "Proxy", ex-middleware)
```

## Development priority (matches the spec)

1. Accounts + profile + program generation (this is the core value of the app)
2. Workout logging + weigh-ins
3. Progress photo wall
4. Manual food log
5. Meal photo scan via a vision API (stretch goal, built last, isolated behind one Server Action so it degrades gracefully if no API key is configured)
