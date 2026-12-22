# Flutter app — contract (not yet built)

Planned stack: Flutter, Riverpod, GoRouter, Dio, `flutter_secure_storage`, Drift (SQLite),
`flutter_local_notifications`, `firebase_messaging`, `adhan_dart` (same algorithms as the web `adhan`).

The backend is ready for it:
1. **Sign in** → `POST /api/auth/sign-in/email`; read the `set-auth-token` response header; store in secure storage; send `Authorization: Bearer <token>`.
2. **Local DB**: one Drift table per synced entity + an `outbox` table `(entity,id,deleted,modifiedAt,data)`.
3. **Sync loop** (identical to `apps/web/src/client/store.ts`): push outbox in ≤100-change batches → apply `applied/superseded` rows, keep `rejected` visible → pull `GET /api/sync?since=cursor` until `hasMore=false` → skip pulled rows that have a pending local edit.
4. **Offline**: all reads from Drift; Quran editions cached from `api.alquran.cloud` (`/v1/quran/{edition}`), audio from `everyayah.com`.
5. **Notifications**: schedule OS local notifications from the same planner logic as `src/client/notify.ts` (tz-aware, reschedule on app open and timezone change).
6. **Push (FCM)**: register token to `push_tokens` (table exists; endpoint to be added).

Test with `flutter test` / `integration_test` once the SDK is installed.
