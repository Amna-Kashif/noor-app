import {
  pgTable, text, boolean, timestamp, uuid, integer, date, real, jsonb,
  uniqueIndex, index, check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/* ───────── Auth tables (Better Auth) ───────── */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("session_user_idx").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("account_user_idx").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ───────── Helpers for synced, user-owned rows ─────────
 * id is generated on the CLIENT (uuid v4) so offline creation works.
 * updatedAt is set by the SERVER on every write (monotonic sync cursor).
 * deletedAt is a tombstone so deletions propagate to other devices.
 */
const synced = () => ({
  id: uuid("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

/* ───────── Profile & settings (one row per user) ───────── */
export const profiles = pgTable("profiles", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  country: text("country"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const preferences = pgTable("preferences", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  language: text("language").notNull().default("en"),
  theme: text("theme").notNull().default("system"),
  fontScale: real("font_scale").notNull().default(1),
  reduceMotion: boolean("reduce_motion").notNull().default(false),
  hijriAdjustment: integer("hijri_adjustment").notNull().default(0), // days, moon-sighting offset
  syncEnabled: boolean("sync_enabled").notNull().default(true),
  onboarded: boolean("onboarded").notNull().default(false),
  interests: jsonb("interests").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  calendarConvention: text("calendar_convention").notNull().default("umalqura"), // umalqura | civil
  occasionPopups: boolean("occasion_popups").notNull().default(true),
  occasionLeadDays: integer("occasion_lead_days").notNull().default(3),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("pref_lang", sql`${t.language} in ('en','ur','ar','ur-Latn')`),
  check("pref_theme", sql`${t.theme} in ('light','dark','system')`),
  check("pref_hijri_adj", sql`${t.hijriAdjustment} between -2 and 2`),
  check("pref_cal_conv", sql`${t.calendarConvention} in ('umalqura','civil')`),
  check("pref_occ_lead", sql`${t.occasionLeadDays} between 0 and 14`),
]);

export const locations = pgTable("locations", {
  ...synced(),
  label: text("label").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  timezone: text("timezone").notNull(),
  isActive: boolean("is_active").notNull().default(false),
}, (t) => [
  index("locations_user_idx").on(t.userId),
  check("loc_lat", sql`${t.latitude} between -90 and 90`),
  check("loc_lng", sql`${t.longitude} between -180 and 180`),
]);

export const prayerSettings = pgTable("prayer_settings", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  method: text("method").notNull().default("MuslimWorldLeague"),
  madhab: text("madhab").notNull().default("shafi"),
  highLatitudeRule: text("high_latitude_rule").notNull().default("auto"),
  adjustments: jsonb("adjustments").notNull().default({}), // per-prayer minute offsets
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("ps_madhab", sql`${t.madhab} in ('shafi','hanafi')`),
  check("ps_hl", sql`${t.highLatitudeRule} in ('auto','MiddleOfTheNight','SeventhOfTheNight','TwilightAngle')`),
]);

export const notificationPreferences = pgTable("notification_preferences", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  prayer: boolean("prayer").notNull().default(true),
  prayerLeadMinutes: integer("prayer_lead_minutes").notNull().default(0),
  suhoor: boolean("suhoor").notNull().default(true),
  suhoorLeadMinutes: integer("suhoor_lead_minutes").notNull().default(30),
  iftar: boolean("iftar").notNull().default(true),
  iftarLeadMinutes: integer("iftar_lead_minutes").notNull().default(10),
  quran: boolean("quran").notNull().default(false),
  worship: boolean("worship").notNull().default(false),
  lastTenNights: boolean("last_ten_nights").notNull().default(true),
  custom: jsonb("custom").notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [check("np_lead", sql`${t.prayerLeadMinutes} between 0 and 120`)]);

/* ───────── Worship tracking ───────── */
export const prayerLogs = pgTable("prayer_logs", {
  ...synced(),
  day: date("day").notNull(), // local calendar date of the user
  prayer: text("prayer").notNull(),
  status: text("status").notNull().default("on_time"),
}, (t) => [
  uniqueIndex("prayer_logs_uq").on(t.userId, t.day, t.prayer),
  check("pl_prayer", sql`${t.prayer} in ('fajr','dhuhr','asr','maghrib','isha','tahajjud','ishraq','duha','rawatib','witr','taraweeh','tahiyyat')`),
  check("pl_status", sql`${t.status} in ('on_time','late','missed','qada')`),
]);

export const fastingLogs = pgTable("fasting_logs", {
  ...synced(),
  day: date("day").notNull(),
  status: text("status").notNull(), // neutral wording: the app never asks why
  kind: text("kind").notNull().default("ramadan"),
  suhoor: boolean("suhoor").notNull().default(false),
  iftar: boolean("iftar").notNull().default(false),
  note: text("note"),
}, (t) => [
  uniqueIndex("fasting_logs_uq").on(t.userId, t.day, t.kind),
  check("fl_status", sql`${t.status} in ('fasted','not_fasted','exempt')`),
  check("fl_kind", sql`${t.kind} in ('ramadan','qada','voluntary')`),
]);

export const worshipGoals = pgTable("worship_goals", {
  ...synced(),
  kind: text("kind").notNull(), // quran_pages | dhikr | charity | prayer | custom
  title: text("title").notNull(),
  target: real("target").notNull(),
  unit: text("unit").notNull().default("count"),
  active: boolean("active").notNull().default(true),
}, (t) => [index("worship_goals_user_idx").on(t.userId), check("wg_target", sql`${t.target} > 0`)]);

export const plannerTasks = pgTable("planner_tasks", {
  ...synced(),
  day: date("day").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull().default("general"),
  done: boolean("done").notNull().default(false),
  position: integer("position").notNull().default(0),
  dueTime: text("due_time"), // HH:MM local
  recurrence: text("recurrence").notNull().default("none"),
}, (t) => [
  index("planner_tasks_user_day_idx").on(t.userId, t.day),
  check("pt_title", sql`char_length(${t.title}) between 1 and 200`),
  check("pt_rec", sql`${t.recurrence} in ('none','daily','weekly')`),
]);

export const dailyJournals = pgTable("daily_journals", {
  ...synced(),
  day: date("day").notNull(),
  body: text("body").notNull().default(""),
  mood: integer("mood"),
}, (t) => [uniqueIndex("daily_journals_uq").on(t.userId, t.day), check("dj_mood", sql`${t.mood} is null or ${t.mood} between 1 and 5`)]);

/* ───────── Quran ───────── */
export const quranBookmarks = pgTable("quran_bookmarks", {
  ...synced(),
  surah: integer("surah").notNull(),
  ayah: integer("ayah").notNull(),
  note: text("note"),
}, (t) => [
  uniqueIndex("quran_bookmarks_uq").on(t.userId, t.surah, t.ayah),
  check("qb_range", sql`${t.surah} between 1 and 114 and ${t.ayah} >= 1`),
]);

export const quranReadingProgress = pgTable("quran_reading_progress", {
  ...synced(),
  day: date("day").notNull(),
  ayahsRead: integer("ayahs_read").notNull().default(0),
  lastSurah: integer("last_surah"),
  lastAyah: integer("last_ayah"),
}, (t) => [uniqueIndex("qrp_uq").on(t.userId, t.day), check("qrp_nonneg", sql`${t.ayahsRead} >= 0`)]);

export const khatamPlans = pgTable("khatam_plans", {
  ...synced(),
  name: text("name").notNull(),
  startDate: date("start_date").notNull(),
  targetDate: date("target_date").notNull(),
  totalUnits: integer("total_units").notNull().default(604), // Madinah mushaf pages
  completedUnits: integer("completed_units").notNull().default(0),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}, (t) => [
  index("khatam_user_idx").on(t.userId),
  check("kp_dates", sql`${t.targetDate} > ${t.startDate}`),
  check("kp_units", sql`${t.completedUnits} between 0 and ${t.totalUnits}`),
]);

/* ───────── Dua / dhikr ───────── */
export const duaFavorites = pgTable("dua_favorites", {
  ...synced(),
  duaKey: text("dua_key").notNull(),
  collection: text("collection"),
}, (t) => [uniqueIndex("dua_fav_uq").on(t.userId, t.duaKey)]);

export const dhikrSessions = pgTable("dhikr_sessions", {
  ...synced(),
  day: date("day").notNull(),
  phrase: text("phrase").notNull(),
  count: integer("count").notNull(),
  target: integer("target"),
}, (t) => [index("dhikr_user_day_idx").on(t.userId, t.day), check("ds_count", sql`${t.count} >= 0`)]);

/* ───────── Charity & Zakat ───────── */
export const charityLogs = pgTable("charity_logs", {
  ...synced(),
  day: date("day").notNull(),
  kind: text("kind").notNull(), // sadaqah | good_deed | volunteer | intention
  title: text("title").notNull(),
  amount: real("amount"),
  currency: text("currency"),
  hours: real("hours"),
  done: boolean("done").notNull().default(true),
}, (t) => [
  index("charity_user_day_idx").on(t.userId, t.day),
  check("cl_kind", sql`${t.kind} in ('sadaqah','good_deed','volunteer','intention')`),
  check("cl_amount", sql`${t.amount} is null or ${t.amount} >= 0`),
]);

export const zakatCalculations = pgTable("zakat_calculations", {
  ...synced(),
  label: text("label").notNull(),
  currency: text("currency").notNull(),
  inputs: jsonb("inputs").notNull(),
  assumptions: jsonb("assumptions").notNull(),
  result: jsonb("result").notNull(),
}, (t) => [index("zakat_user_idx").on(t.userId)]);

/* ───────── Content bookmarks, notifications, push ───────── */
export const userContentBookmarks = pgTable("user_content_bookmarks", {
  ...synced(),
  contentId: uuid("content_id").notNull(),
}, (t) => [uniqueIndex("ucb_uq").on(t.userId, t.contentId)]);

export const notificationLogs = pgTable("notification_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  channel: text("channel").notNull(), // web | fcm | local
  status: text("status").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("nl_user_idx").on(t.userId, t.sentAt)]);

export const pushTokens = pgTable("push_tokens", {
  token: text("token").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("push_user_idx").on(t.userId)]);

/* ───────── Admin-managed content (public, not user-owned) ───────── */
export const contentSources = pgTable("content_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  url: text("url"),
  license: text("license"),
});

export const contentItems = pgTable("content_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull(), // reminder | hadith | article | tip | event | faq
  title: text("title").notNull(),
  body: text("body").notNull(),
  arabic: text("arabic"),
  reference: text("reference").notNull(), // a citation is mandatory
  grading: text("grading"),
  locale: text("locale").notNull().default("en"),
  sourceId: uuid("source_id").references(() => contentSources.id, { onDelete: "set null" }),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("content_kind_idx").on(t.kind, t.published),
  check("ci_kind", sql`${t.kind} in ('reminder','hadith','article','tip','event','faq')`),
  check("ci_ref", sql`char_length(${t.reference}) > 0`),
]);


/* ───────── Spiritual habits, learning progress, quizzes, journal ───────── */
export const habitGoals = pgTable("habit_goals", {
  ...synced(),
  presetKey: text("preset_key"), // set for built-in suggestions so the title can be shown in the user's language
  title: text("title").notNull(),
  frequency: text("frequency").notNull().default("daily"), // daily | weekly | monthly
  target: integer("target").notNull().default(1), // completions wanted per period
  unit: text("unit").notNull().default("times"),
  reminderTime: text("reminder_time"), // HH:MM local, optional
  active: boolean("active").notNull().default(true),
  position: integer("position").notNull().default(0),
}, (t) => [
  index("habit_goals_user_idx").on(t.userId),
  check("hg_freq", sql`${t.frequency} in ('daily','weekly','monthly')`),
  check("hg_target", sql`${t.target} between 1 and 10000`),
]);

export const habitLogs = pgTable("habit_logs", {
  ...synced(),
  goalId: uuid("goal_id").notNull(),
  day: date("day").notNull(),
  count: integer("count").notNull().default(1),
  note: text("note"),
}, (t) => [
  uniqueIndex("habit_logs_uq").on(t.userId, t.goalId, t.day),
  index("habit_logs_day_idx").on(t.userId, t.day),
  check("hl_count", sql`${t.count} between 0 and 100000`),
]);

/** One row per thing a user is learning (tafseer lesson, Name of Allah, prophet, du'a, ayah): drives progress, memorisation and revision. */
export const learningItems = pgTable("learning_items", {
  ...synced(),
  kind: text("kind").notNull(),
  itemKey: text("item_key").notNull(),
  status: text("status").notNull().default("learning"), // learning | learned
  box: integer("box").notNull().default(0), // Leitner box 0-5 for spaced repetition
  dueDate: date("due_date"),
  learnedAt: timestamp("learned_at", { withTimezone: true }),
  lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
  correct: integer("correct").notNull().default(0),
  wrong: integer("wrong").notNull().default(0),
}, (t) => [
  uniqueIndex("learning_items_uq").on(t.userId, t.kind, t.itemKey),
  index("learning_items_due_idx").on(t.userId, t.dueDate),
  check("li_kind", sql`${t.kind} in ('tafseer','name','prophet','dua','ayah','hadith','story')`),
  check("li_status", sql`${t.status} in ('learning','learned')`),
  check("li_box", sql`${t.box} between 0 and 5`),
]);

export const quizAttempts = pgTable("quiz_attempts", {
  ...synced(),
  day: date("day").notNull(),
  kind: text("kind").notNull(), // names | prophets | tafseer | calendar | duas | daily
  score: integer("score").notNull(),
  total: integer("total").notNull(),
}, (t) => [
  index("quiz_attempts_user_idx").on(t.userId, t.day),
  check("qa_score", sql`${t.score} >= 0 and ${t.total} >= 1 and ${t.score} <= ${t.total}`),
]);

export const journalEntries = pgTable("journal_entries", {
  ...synced(),
  day: date("day").notNull(),
  kind: text("kind").notNull(), // reflection | gratitude | dua | goal
  body: text("body").notNull(),
}, (t) => [
  index("journal_entries_user_idx").on(t.userId, t.day),
  check("je_kind", sql`${t.kind} in ('reflection','gratitude','dua','goal')`),
]);

/**
 * One row per user per occasion per Hijri year: everything personal about an occasion in one place —
 * popup state (viewed / dismissed), saved, reminder, the user's checklist and reflection note.
 */
export const occasionPlans = pgTable("occasion_plans", {
  ...synced(),
  occasionKey: text("occasion_key").notNull(), // matches an id in src/content/occasions.ts
  hijriYear: integer("hijri_year").notNull(),
  viewedAt: timestamp("viewed_at", { withTimezone: true }),
  dismissedAt: timestamp("dismissed_at", { withTimezone: true }),
  saved: boolean("saved").notNull().default(false),
  remind: boolean("remind").notNull().default(false),
  checklist: jsonb("checklist").$type<{ id: string; text: string; done: boolean }[]>().notNull().default(sql`'[]'::jsonb`),
  note: text("note"),
}, (t) => [
  uniqueIndex("occasion_plans_uq").on(t.userId, t.occasionKey, t.hijriYear),
  check("op_year", sql`${t.hijriYear} between 1300 and 1700`),
]);

/** Entities exposed by the sync protocol: name → table. */
export const SYNCED_TABLES = {
  locations, prayerLogs, fastingLogs, worshipGoals, plannerTasks, dailyJournals,
  quranBookmarks, quranReadingProgress, khatamPlans, duaFavorites, dhikrSessions,
  charityLogs, zakatCalculations, userContentBookmarks,
  habitGoals, habitLogs, learningItems, quizAttempts, journalEntries, occasionPlans,
} as const;
export type SyncedEntity = keyof typeof SYNCED_TABLES;
