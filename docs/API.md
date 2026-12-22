# API

Base: your web origin. Auth is a cookie (web) or `Authorization: Bearer <token>` (mobile). All routes except `/api/auth/*` return `401 {"error":"unauthorized"}` without a session.

## Auth — Better Auth (`/api/auth/*`)
`POST /api/auth/sign-up/email {name,email,password≥8}` · `POST /api/auth/sign-in/email {email,password}` ·
`POST /api/auth/sign-out` · `GET /api/auth/get-session` · `POST /api/auth/request-password-reset {email,redirectTo}` ·
`POST /api/auth/reset-password {newPassword,token}` · `/api/auth/sign-in/social` (Google, if configured).
**Mobile:** the sign-in/sign-up response includes the header `set-auth-token`; store it in secure storage and send it as a Bearer token. Rate limited (8 sign-ins / 5 sign-ups per minute per IP).

## Sync — `/api/sync`
`GET ?since=<ISO cursor>` → `{ cursor, changes:[{entity,row}], hasMore }` (rows changed at/after `since`, inclusive; dedupe by `id`; keep calling while `hasMore`).
`POST { changes:[{ entity, id(uuid), deleted?, modifiedAt(ISO), data:{…} }] }` (≤500) → `{ results:[…] }`, one per change, in order:
- `applied` + canonical `row` (adopt it — its `id` may differ for natural-key merges)
- `superseded` + server `row` (server copy is newer — adopt it)
- `rejected` + `reason` (validation failed / `forbidden` / `duplicate`) — surface to the user
Entities: `locations prayerLogs fastingLogs worshipGoals plannerTasks dailyJournals quranBookmarks quranReadingProgress khatamPlans duaFavorites dhikrSessions charityLogs zakatCalculations userContentBookmarks` — field rules in `src/server/sync-schemas.ts`. Limits: 60 pushes + 120 pulls / minute / user.

## Settings — `/api/settings`
`GET` → `{profile,preferences,prayer,notifications}` · `PUT` partial sections (validated).

## Account — `/api/account`
`GET` → JSON export of all your data · `DELETE {"confirm":"DELETE"}` → permanently deletes the account and (via cascade) all data.
