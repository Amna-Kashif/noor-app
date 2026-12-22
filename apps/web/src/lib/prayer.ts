import {
  Coordinates, CalculationMethod, CalculationParameters, Madhab, HighLatitudeRule,
  PrayerTimes, Qibla,
} from "adhan";

/**
 * Prayer times are computed on-device with the `adhan` library (astronomical
 * algorithms, no network needed → works offline). Methods differ only in the
 * twilight angles used for Fajr/Isha (and Maghrib/Isha offsets for some).
 */
export const METHODS = {
  MuslimWorldLeague: { label: "Muslim World League", note: "Fajr 18°, Isha 17°. Common in Europe, Far East, parts of US." },
  Karachi: { label: "University of Islamic Sciences, Karachi", note: "Fajr 18°, Isha 18°. Common in Pakistan, India, Bangladesh." },
  Egyptian: { label: "Egyptian General Authority of Survey", note: "Fajr 19.5°, Isha 17.5°. Africa, Syria, Lebanon." },
  UmmAlQura: { label: "Umm al-Qura, Makkah", note: "Fajr 18.5°, Isha 90 min after Maghrib (120 in Ramadan)." },
  Dubai: { label: "Dubai", note: "Fajr 18.2°, Isha 18.2°." },
  Qatar: { label: "Qatar", note: "Fajr 18°, Isha 90 min after Maghrib." },
  Kuwait: { label: "Kuwait", note: "Fajr 18°, Isha 17.5°." },
  Singapore: { label: "Singapore (MUIS)", note: "Fajr 20°, Isha 18°." },
  Turkey: { label: "Diyanet, Turkey", note: "Fajr 18°, Isha 17°." },
  Tehran: { label: "Institute of Geophysics, Tehran", note: "Fajr 17.7°, Maghrib 4.5°, Isha 14°." },
  NorthAmerica: { label: "ISNA, North America", note: "Fajr 15°, Isha 15°." },
  MoonsightingCommittee: { label: "Moonsighting Committee", note: "Seasonal adjustments, good for high latitudes." },
} as const;
export type MethodKey = keyof typeof METHODS;

export const HIGH_LAT_RULES = ["auto", "MiddleOfTheNight", "SeventhOfTheNight", "TwilightAngle"] as const;
export type HighLatRule = (typeof HIGH_LAT_RULES)[number];

export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";
export const PRAYER_ORDER: PrayerName[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
export const FARD_PRAYERS: Exclude<PrayerName, "sunrise">[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export interface PrayerConfig {
  latitude: number;
  longitude: number;
  method: MethodKey;
  madhab: "shafi" | "hanafi";
  highLatitudeRule: HighLatRule;
  /** minutes added to each prayer, e.g. { fajr: 2 } */
  adjustments?: Partial<Record<PrayerName, number>>;
}

function buildParams(cfg: PrayerConfig): CalculationParameters {
  const params = CalculationMethod[cfg.method]();
  params.madhab = cfg.madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  const coords = new Coordinates(cfg.latitude, cfg.longitude);
  if (cfg.highLatitudeRule === "auto") {
    params.highLatitudeRule = HighLatitudeRule.recommended(coords);
  } else {
    params.highLatitudeRule = HighLatitudeRule[cfg.highLatitudeRule];
  }
  for (const [k, v] of Object.entries(cfg.adjustments ?? {})) {
    (params.adjustments as unknown as Record<string, number>)[k] = v ?? 0;
  }
  return params;
}

export type DayTimes = Record<PrayerName, Date>;

/** `date` supplies the calendar day (year/month/day read in LOCAL time of that Date). */
export function prayerTimesFor(date: Date, cfg: PrayerConfig): DayTimes {
  const pt = new PrayerTimes(new Coordinates(cfg.latitude, cfg.longitude), date, buildParams(cfg));
  return { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha };
}

/** Next upcoming prayer from `now`; rolls over to tomorrow's Fajr after Isha. */
export function nextPrayer(now: Date, cfg: PrayerConfig): { name: PrayerName; at: Date } {
  const today = prayerTimesFor(now, cfg);
  for (const name of PRAYER_ORDER) if (today[name] > now) return { name, at: today[name] };
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  return { name: "fajr", at: prayerTimesFor(tomorrow, cfg).fajr };
}

/**
 * Suhoor ends at Fajr; Iftar is Maghrib. Returns the NEXT occurrence of each
 * (Suhoor end after today's Fajr rolls to tomorrow's).
 */
export function fastingTargets(now: Date, cfg: PrayerConfig) {
  const today = prayerTimesFor(now, cfg);
  const tomorrow = prayerTimesFor(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12), cfg);
  return {
    suhoorEnd: today.fajr > now ? today.fajr : tomorrow.fajr,
    iftar: today.maghrib > now ? today.maghrib : tomorrow.maghrib,
    fastingNow: now >= today.fajr && now < today.maghrib,
  };
}

/** Qibla bearing in degrees clockwise from true north. */
export function qiblaBearing(lat: number, lng: number): number {
  return Qibla(new Coordinates(lat, lng));
}

const KAABA = { lat: 21.422487, lng: 39.826206 };
/** Great-circle distance to the Kaaba in km (haversine). */
export function distanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371.0088;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(KAABA.lat - lat);
  const dLng = toRad(KAABA.lng - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Format a Date as HH:mm in a given IANA zone (so the timetable shows the *location's* time). */
export function formatInZone(d: Date, timeZone: string, hour12 = false): string {
  if (Number.isNaN(d.getTime())) return "—"; // e.g. no sunrise/sunset during polar midnight sun
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12, timeZone }).format(d);
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(h)}:${p(m)}:${p(sec)}`;
}
