# What you still need to do

## 1. To put the app online (blocking)
1. Open https://vercel.com/amna-kashifs-projects/~/integrations/accept-terms/neon?source=cli and accept the Neon terms. Then tell Claude "deploy": it creates the database, runs migrations 0000–0003, sets secrets, deploys and smoke-tests.
   (Alternative: a UI-only preview deploy without a database — guests work, sign-in/sync do not.)
2. In Vercel → Project → Environment Variables set:
   - `BETTER_AUTH_SECRET` (any long random string) and `BETTER_AUTH_URL` (your final https URL)
   - `RESEND_API_KEY` and `EMAIL_FROM` (verification and password-reset emails)
   - `ANTHROPIC_API_KEY` (turns on AI answers in /ask; optional `ANTHROPIC_MODEL`)
   - Optional: `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (Google sign-in), `ADMIN_EMAILS`, VAPID keys (web push)
3. Buy/point a domain if you want one, and add it to `TRUSTED_ORIGINS` if it differs from `BETTER_AUTH_URL`.

## 2. Religious review (cannot be done by software)
4. Have a qualified scholar review every occasion page (`src/content/occasions.ts`), the Rajab / Mi'raj / Bara'at wording, tafseer, prophet stories and hadith renderings.
5. Have a native Roman Urdu speaker review all Roman Urdu text (it is marked "draft" in the app until you set it as reviewed).
6. Decide your moon-sighting policy for Pakistan (calculated dates can be a day off) and tell users to use the offset in Settings.

## 3. Test on real devices
7. Try on a real Android and iPhone (install as PWA): notifications, location permission, Qibla compass, Quran audio.
8. Try signing in on two devices and confirm data syncs.
9. Test Google sign-in and the emails once keys are added.

## 4. Content gaps you may want filled
10. Du'a for travel from hadith (needs a verified Arabic source), custom user du'a collections, admin panel / CMS for content, FAQ articles.
11. Decide whether to keep Unsplash photos or use your own; Unsplash needs no credit, but names are in `src/content/photos.ts`.
12. Quran audio, widgets and a native Flutter app are not built (see docs/MOBILE.md).

## 5. Before launch
13. Add a privacy policy and terms page (the Ask assistant sends questions to Anthropic; location is stored on the device and, if signed in, synced).
14. Use Upstash (or similar) for rate limiting across servers; the current limiter is per server instance.
15. Rotate/keep secrets out of git. Set up error monitoring (e.g. Sentry) and backups for the Neon database.
