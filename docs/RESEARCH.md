# Research notes (what was actually checked, 2026-12-06)

**Not done:** I did not browse or install Muslim Pro, Pillars or other apps, so there is no feature-by-feature
competitor audit here. The feature set follows the brief and common Ramadan-app patterns.

## APIs tested live (HTTP calls made from this machine)
| Service | Result | Notes |
|---|---|---|
| api.aladhan.com `/v1/timings` | 200, no key | Used only as a **reference** to validate the offline `adhan` calculation (Karachi, method 1, school 1). |
| api.alquran.cloud `/v1/surah`, `/v1/quran/{edition}` | 200, no key | `quran-uthmani` (~2.1 MB), `en.sahih`, `ur.jalandhry`, `en.transliteration`, edition lists all returned. Used at runtime. Check their terms/attribution (Tanzil text requires attribution & unmodified text) before launch. |
| api.quran.com v4 `/chapters` | 200, no key | Alternative source; not used. |
| everyayah.com audio | 200 for all 6 reciters tested | Hot-linked MP3s; consider self-hosting/CDN for scale. |
| geocoding-api.open-meteo.com | 200, no key | City search. Free for non-commercial use — review terms for commercial launch. |

No rate limits/pricing pages were reviewed; treat all as "best effort, free tier" and add caching before heavy use.

## Library versions (from `npm view`, same day)
Next 16.5.0, React 19.3.1, Drizzle ORM 0.45.4 / kit 0.31.11, @neondatabase/serverless 1.2.2, Better Auth 1.7.29,
motion 15.0.1, adhan 4.4.6, zod 4.6.7, Tailwind 4.3.x, Vitest 5.1.2, PGlite 0.6.1. Dart SDK 3.12.2 present; Flutter SDK absent.

## Scholarly/accuracy notes
- Nisab: 87.48 g gold / 612.36 g silver, 2.5% — configurable; jewellery treatment differs by school (made a toggle).
- Laylat al-Qadr: worded as "sought in the odd nights of the last ten"; no exact date claimed.
- Ramadan start: calculated (Umm al-Qura) ±1–2 days with user offset for local moon sighting.
- Hadith reminders carry collection + number + grading; English is a paraphrase — needs scholar review before publishing.
