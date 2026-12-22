# Deployment

## 1. Neon
1. Create a project at neon.tech; copy the **pooled** connection string.
2. `cd apps/web && set DATABASE_URL=<string> && npm run db:migrate` (PowerShell: `$env:DATABASE_URL="…"`).

## 2. Vercel
1. Import the repo; **Root Directory = `apps/web`**.
2. Environment variables (see `apps/web/.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL` (your https origin), `RESEND_API_KEY` + `EMAIL_FROM`, `REQUIRE_EMAIL_VERIFICATION=true`, optional `GOOGLE_CLIENT_ID/SECRET` (redirect URI `https://<origin>/api/auth/callback/google`), `ADMIN_EMAILS`.
3. Deploy. First sign-up works immediately.

> Not yet run against a real Neon project from this environment — run migrations on a Neon *branch* first.

## 3. Mobile (when apps/mobile exists)
`flutter build apk --release` / `flutter build ipa` (macOS + Xcode). FCM needs a Firebase project and `google-services.json` / `GoogleService-Info.plist`.

## Production security checklist
- [ ] `BETTER_AUTH_SECRET` set, ≥32 random bytes; never committed
- [ ] `REQUIRE_EMAIL_VERIFICATION=true` and Resend domain verified
- [ ] `DATABASE_URL` only in Vercel env; Neon role has no superuser
- [ ] Global rate limiting (Upstash/Vercel KV) in front of `/api/sync`
- [ ] Add Postgres RLS as defence in depth
- [ ] Review all Islamic content with a qualified scholar before publishing
- [ ] Backups: enable Neon point-in-time restore

## Neon database — status (22 Dec 2026)
- Database: Neon Postgres 18 (`neondb`, pooled endpoint, us-east-2). Connection string lives only in `apps/web/.env.local` (git-ignored) and in Vercel as a **sensitive** Production variable.
- Migrations 0000–0003 applied (`node --env-file=.env.local node_modules/drizzle-kit/bin.cjs migrate`); 32 tables. Check any time with `npm run db:check` (read-only, never prints the URL).
- No seed data is required: all Islamic content ships in code; the `content_*` tables are unused by the app.
- End-to-end test against Neon through the running app: sign-up, session, sync push/pull, JSON export all passed; the throwaway test account was then deleted (0 users, 0 rows left).
- Vercel Production variables set: `DATABASE_URL`, `BETTER_AUTH_SECRET` (new, random). Still to set before the first deploy: `BETTER_AUTH_URL` (final https URL), `RESEND_API_KEY` + `EMAIL_FROM`, optional `ANTHROPIC_API_KEY`. Preview-environment variables are not set.
- Latency: from Pakistan each query to us-east-2 took 0.4–2 s, so local dev against Neon is slow (a sync push took ~47 s). On Vercel (iad1, same region) it should be milliseconds; keep the function region at `iad1`. Not yet measured in production.

## Live deployment (22 Dec 2026)
- URL: https://noor-app-islam.vercel.app (Vercel project `noor-app`, function region iad1, next to Neon us-east-2).
- Production variables: `DATABASE_URL`, `BETTER_AUTH_SECRET` (sensitive), `BETTER_AUTH_URL=https://noor-app-islam.vercel.app`. Not set: `RESEND_API_KEY`, `EMAIL_FROM`, `ANTHROPIC_API_KEY` (Ask AI stays off and shows verified du'as only).
- Production checks passed: sign-up, session, sign-in/out, sync push/pull, JSON export, Ask without key, account delete; all pages 200; no secret strings in served HTML/JS. Test accounts were deleted (0 users left).

## Resend (email verification + password reset)
Until `RESEND_API_KEY` is set, production cannot send email: "Forgot password" will fail for real accounts, and keep `REQUIRE_EMAIL_VERIFICATION` unset (false) or nobody can sign in.
1. Create a free account at https://resend.com.
2. Domains → Add Domain → enter a domain you own (e.g. `noor.example.com` or a subdomain). Add the DNS records Resend shows (SPF TXT, DKIM CNAME/TXT, and optionally DMARC) at your DNS provider, then click Verify. Without a verified domain Resend only lets you send to your own Resend account email (`onboarding@resend.dev` sender).
3. API Keys → Create API Key → permission "Sending access", restricted to your domain. Copy it once.
4. In Vercel: Project → Settings → Environment Variables → add `RESEND_API_KEY` (mark Sensitive, Production) and `EMAIL_FROM` = `Noor <noreply@your-verified-domain>`.
5. Redeploy (Deployments → ⋯ → Redeploy), then test "Forgot password" with your own email.
6. Only after that works, optionally add `REQUIRE_EMAIL_VERIFICATION=true` and redeploy.
Never paste the key into chat or commit it.
