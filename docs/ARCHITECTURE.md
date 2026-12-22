# Architecture

```
 Browser (Next.js client)                 Flutter app (planned)
  localStorage store + outbox               Drift/SQLite + outbox
        │  cookie session                          │  Bearer token (secure storage)
        └──────────────┬───────────────────────────┘
                       ▼
          Next.js Route Handlers (Vercel)
   /api/auth/*  Better Auth   /api/sync  push+pull   /api/settings  /api/account
                       │  Drizzle ORM
                       ▼
                 Neon PostgreSQL
```

## Key decisions (and why)
| Decision | Why |
|---|---|
| **Local-first + outbox sync** | Offline reading, planner, tasbeeh, fasting check-ins must never lose data. Writes hit local storage instantly and are queued. |
| **One generic sync protocol** (`POST/GET /api/sync`) | Web and mobile share business rules; adding an entity = one table + one zod schema. |
| **Client-generated UUID ids + server `updated_at` + tombstones** | Offline creation, idempotent retries, deletions propagate. |
| **Last-write-wins** with server-side validation | Right trade-off for personal single-user data; superseded edits return the server copy so nothing is silently lost. Natural keys (day+prayer, day+kind…) merge duplicates created offline on two devices. |
| **Prayer times computed on-device (`adhan`)** | Works offline, no API limits/keys. Verified against Aladhan. |
| **Hijri via `Intl` Umm al-Qura + user offset** | No dependency; offset handles local moon sighting. |
| **Quran text from alquran.cloud (Tanzil Uthmani)** | Tested, no key. Fetched whole-edition, stored byte-for-byte in IndexedDB. Never generated or edited. Audio: everyayah.com (6 reciters tested). |
| **Better Auth + `bearer` plugin** | One auth system for cookies (web) and tokens (mobile); scrypt hashing; built-in rate limit. |
| **Embedded PGlite for dev** | Zero-setup dev against the same migrations; hard-disabled in production. |

## Database
Schema in `apps/web/src/db/schema.ts`; migration in `apps/web/drizzle/`. Every user-owned table has
`user_id → user(id) ON DELETE CASCADE`, so account deletion removes everything. CHECK constraints
mirror validation (surah 1–114, enums, non-negative amounts…) so the DB rejects bad data even if app code is bypassed.
Isolation is enforced in application code (every query is scoped by the session user id) and tested.
*Not* enforced with Postgres RLS (Neon HTTP + shared role); adding RLS is a recommended hardening step.

## Design system
Tokens in `globals.css` (emerald / ivory / muted-gold / midnight), Fraunces + Figtree + Amiri Quran,
8-point-star lattice, lantern + crescent marks. Motion: page transitions, staggered entrances,
animated progress rings, drag-to-reorder, bottom sheet; `MotionConfig` + CSS honour reduced-motion.

## Prayer calculation differences
Methods differ in the Fajr/Isha sun angle (e.g. MWL 18°/17°, Karachi 18°/18°, Egyptian 19.5°/17.5°,
ISNA 15°/15°). Asr: standard (shadow = 1×) vs Hanafi (2×). Far from the equator, twilight can persist
all night, so a high-latitude rule (middle of night / one-seventh / twilight angle) is applied;
"Automatic" picks the recommended rule for the latitude.
