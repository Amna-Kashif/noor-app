import { z } from "zod";
import type { SyncedEntity } from "@/db/schema";

const day = z.iso.date();
const uuid = z.uuid();
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/**
 * Client-writable fields per synced entity. Anything not listed here
 * (user_id, timestamps, …) is stripped, so a client can never set ownership.
 * Natural keys (used to dedupe the same logical record created offline on
 * two devices) are declared in NATURAL_KEYS.
 */
export const ENTITY_SCHEMAS = {
  locations: z.object({
    label: z.string().min(1).max(120), latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180), timezone: z.string().min(1).max(64), isActive: z.boolean().default(false),
  }),
  prayerLogs: z.object({
    day, prayer: z.enum(["fajr", "dhuhr", "asr", "maghrib", "isha", "tahajjud", "ishraq", "duha", "rawatib", "witr", "taraweeh", "tahiyyat"]),
    status: z.enum(["on_time", "late", "missed", "qada"]).default("on_time"),
  }),
  fastingLogs: z.object({
    day, status: z.enum(["fasted", "not_fasted", "exempt"]),
    kind: z.enum(["ramadan", "qada", "voluntary"]).default("ramadan"),
    suhoor: z.boolean().default(false), iftar: z.boolean().default(false), note: z.string().max(2000).nullish(),
  }),
  worshipGoals: z.object({
    kind: z.enum(["quran_pages", "dhikr", "charity", "prayer", "custom"]), title: z.string().min(1).max(200),
    target: z.number().positive().max(1_000_000), unit: z.string().max(32).default("count"), active: z.boolean().default(true),
  }),
  plannerTasks: z.object({
    day, title: z.string().min(1).max(200), category: z.string().min(1).max(40).default("general"),
    done: z.boolean().default(false), position: z.number().int().min(0).max(100_000).default(0),
    dueTime: hhmm.nullish(), recurrence: z.enum(["none", "daily", "weekly"]).default("none"),
  }),
  dailyJournals: z.object({ day, body: z.string().max(20_000).default(""), mood: z.number().int().min(1).max(5).nullish() }),
  quranBookmarks: z.object({ surah: z.number().int().min(1).max(114), ayah: z.number().int().min(1).max(286), note: z.string().max(1000).nullish() }),
  quranReadingProgress: z.object({
    day, ayahsRead: z.number().int().min(0).max(7000), lastSurah: z.number().int().min(1).max(114).nullish(),
    lastAyah: z.number().int().min(1).max(286).nullish(),
  }),
  khatamPlans: z.object({
    name: z.string().min(1).max(120), startDate: day, targetDate: day,
    totalUnits: z.number().int().min(1).max(10_000).default(604), completedUnits: z.number().int().min(0).default(0),
    completedAt: z.iso.datetime().nullish(),
  }).refine((v) => v.targetDate > v.startDate, { message: "targetDate must be after startDate" })
    .refine((v) => v.completedUnits <= v.totalUnits, { message: "completedUnits exceeds totalUnits" }),
  duaFavorites: z.object({ duaKey: z.string().min(1).max(120), collection: z.string().max(80).nullish() }),
  dhikrSessions: z.object({ day, phrase: z.string().min(1).max(200), count: z.number().int().min(0).max(10_000_000), target: z.number().int().min(1).nullish() }),
  charityLogs: z.object({
    day, kind: z.enum(["sadaqah", "good_deed", "volunteer", "intention"]), title: z.string().min(1).max(200),
    amount: z.number().min(0).nullish(), currency: z.string().length(3).nullish(), hours: z.number().min(0).max(24).nullish(),
    done: z.boolean().default(true),
  }),
  zakatCalculations: z.object({
    label: z.string().min(1).max(120), currency: z.string().length(3),
    inputs: z.record(z.string(), z.unknown()), assumptions: z.record(z.string(), z.unknown()), result: z.record(z.string(), z.unknown()),
  }),
  userContentBookmarks: z.object({ contentId: uuid }),
  habitGoals: z.object({
    presetKey: z.string().max(40).nullish(), title: z.string().min(1).max(160),
    frequency: z.enum(["daily", "weekly", "monthly"]).default("daily"),
    target: z.number().int().min(1).max(10_000).default(1), unit: z.string().min(1).max(32).default("times"),
    reminderTime: hhmm.nullish(), active: z.boolean().default(true), position: z.number().int().min(0).max(10_000).default(0),
  }),
  habitLogs: z.object({ goalId: uuid, day, count: z.number().int().min(0).max(100_000).default(1), note: z.string().max(2000).nullish() }),
  learningItems: z.object({
    kind: z.enum(["tafseer", "name", "prophet", "dua", "ayah", "hadith", "story"]), itemKey: z.string().min(1).max(80),
    status: z.enum(["learning", "learned"]).default("learning"), box: z.number().int().min(0).max(5).default(0),
    dueDate: day.nullish(), learnedAt: z.iso.datetime().nullish(), lastReviewedAt: z.iso.datetime().nullish(),
    correct: z.number().int().min(0).max(1_000_000).default(0), wrong: z.number().int().min(0).max(1_000_000).default(0),
  }),
  quizAttempts: z.object({ day, kind: z.string().min(1).max(24), score: z.number().int().min(0).max(1000), total: z.number().int().min(1).max(1000) })
    .refine((v) => v.score <= v.total, { message: "score exceeds total" }),
  journalEntries: z.object({ day, kind: z.enum(["reflection", "gratitude", "dua", "goal"]), body: z.string().min(1).max(10_000) }),
  occasionPlans: z.object({
    occasionKey: z.string().regex(/^[a-z0-9-]{1,60}$/), hijriYear: z.number().int().min(1300).max(1700),
    viewedAt: z.iso.datetime().nullish(), dismissedAt: z.iso.datetime().nullish(),
    saved: z.boolean().default(false), remind: z.boolean().default(false),
    checklist: z.array(z.object({ id: z.string().min(1).max(40), text: z.string().min(1).max(200), done: z.boolean() })).max(50).default([]),
    note: z.string().max(5000).nullish(),
  }),
} satisfies Record<SyncedEntity, z.ZodType>;

/** Columns that identify "the same logical record" across devices (besides user). */
export const NATURAL_KEYS: Partial<Record<SyncedEntity, string[]>> = {
  prayerLogs: ["day", "prayer"],
  fastingLogs: ["day", "kind"],
  dailyJournals: ["day"],
  quranBookmarks: ["surah", "ayah"],
  quranReadingProgress: ["day"],
  duaFavorites: ["duaKey"],
  userContentBookmarks: ["contentId"],
  habitLogs: ["goalId", "day"],
  learningItems: ["kind", "itemKey"],
  occasionPlans: ["occasionKey", "hijriYear"],
};

export const ChangeSchema = z.object({
  entity: z.enum(Object.keys(ENTITY_SCHEMAS) as [SyncedEntity, ...SyncedEntity[]]),
  id: uuid,
  deleted: z.boolean().default(false),
  /** When the user made the edit on their device (ISO). Drives last-write-wins. */
  modifiedAt: z.iso.datetime(),
  data: z.record(z.string(), z.unknown()).default({}),
});
export type Change = z.infer<typeof ChangeSchema>;

export const PushBodySchema = z.object({ changes: z.array(ChangeSchema).max(500) });
