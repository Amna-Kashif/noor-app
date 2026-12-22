# Content sources, licences and what is *not* included

Principle: religious text is **sourced and attributed, never invented**. Editorial text written for Noor is labelled
as editorial. Anything we could not source reliably is shown as "not available", not filled in.

| Content | Source | How used | Licence / caveat |
|---|---|---|---|
| Quran Arabic (Uthmani) | alquran.cloud | fetched, cached, never edited or generated | confirm terms before launch |
| English translation | Saheeh International via alquran.cloud | shown with name | confirm terms |
| Roman Urdu translation | Maududi, Quran.com resource 831 | published text, labelled | confirm terms before launch |
| Tafseer text | Quran.com API: Tazkirul Quran EN (817) / UR (818), Ibn Kathir abridged (169), Ma'arif al-Qur'an (168), Bayan ul Quran (159) | fetched live per passage, edition + author shown | publisher licences must be confirmed before public launch; needs internet |
| Hadith | hadith-api (fawazahmed0), Unlicense | text unaltered; reference + dataset grading shown | verify grading with a scholar for rulings |
| 99 Names (Arabic, transliteration, English) | Aladhan Asma al-Husna API | stored verbatim (including source typos) | licence/terms **unclear** — confirm before commercial use |
| Names — Roman Urdu meaning | drafted for Noor | flagged unreviewed | needs review |
| Names — detailed explanations, audio | **none** | not included | no licensed/verified source integrated |
| Tafseer lessons ("why / learn / apply / reflect") | written for Noor from the plain meaning of each passage | labelled "Editorial — not tafseer"; no asbab al-nuzul, no hadith claims | scholar review recommended |
| Islamic calendar & monthly guidance | written for Noor; each hadith cited was checked against the hadith-api dataset; Quran refs checked against ayah counts | entries typed *established / historical / cultural / scholarly difference* with sources | month starts depend on moon sighting; scholar review recommended |
| Prophet stories, morals | written for Noor from the Quran (+ named authentic hadith) | labelled; Roman Urdu is a draft | scholar review recommended |
| Prophets list | the 25 commonly identified by name in the Quran | wording never claims the Quran says "exactly 25"; links Quran 40:78 | — |
| Prayer times | `adhan` (computed offline) | — | — |

Not claimed anywhere: virtue/reward numbers without a cited authentic source, fatwa, personalised religious advice.

## Occasions
References reuse the verified month entries (`apps/web/src/content/months.ts`) plus a few additions checked against the open hadith dataset. Calendar maths use Intl `islamic-umalqura` / `islamic-civil`. Photos: Unsplash (Daniel Carmona, Abrar Dhalwala, Hakam magdea fardana ansie, Omar Abozeid, GR Stocks, Sam Riz, Rawan Yasser), credited in `src/content/photos.ts` (no on-page watermark; Unsplash does not require it).
