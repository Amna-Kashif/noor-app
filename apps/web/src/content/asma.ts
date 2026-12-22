import type { QuizQ } from "./quiz-types";
import { distractors, shuffle } from "@/lib/srs";

/**
 * Asma ul Husna — the 99 Names of Allah.
 * `n`, `arabic`, `translit` and `en` are copied VERBATIM from the Aladhan dataset (api.aladhan.com/v1/asmaAlHusna,
 * fetched 2026-12-06) — including its spelling — and must not be edited by hand.
 * `ur` is a short Roman Urdu rendering of the English meaning drafted for Noor; it is NOT reviewed (show <DraftNote />).
 */
export interface AsmaName {
  /** 1..99, as numbered in the dataset */
  n: number;
  /** Arabic with diacritics, exactly as returned by the source */
  arabic: string;
  translit: string;
  /** English meaning, exactly as returned by the source */
  en: string;
  /** Unreviewed Roman Urdu draft of the meaning */
  ur: string;
}

export const ASMA_SOURCE = {
  name: "Aladhan Asma al-Husna dataset (api.aladhan.com)",
  url: "https://aladhan.com/asma-al-husna",
  api: "https://api.aladhan.com/v1/asmaAlHusna",
  note: "Arabic, transliteration and English meaning are reproduced unchanged from the Aladhan dataset. The licence/terms of this dataset should be confirmed before commercial use.",
} as const;

/** Short reference used on cards, quiz explanations and shared images. */
export const ASMA_REF = "Asma ul Husna · Aladhan dataset";

export const ASMA: readonly AsmaName[] = [
  { n: 1, arabic: "الرَّحْمَنُ", translit: "Ar Rahmaan", en: "The Beneficent", ur: "Nihayat meharban" },
  { n: 2, arabic: "الرَّحِيمُ", translit: "Ar Raheem", en: "The Merciful", ur: "Bahut reham karne wala" },
  { n: 3, arabic: "الْمَلِكُ", translit: "Al Malik", en: "The King / Eternal Lord", ur: "Badshah, hamesha rehne wala Maalik" },
  { n: 4, arabic: "الْقُدُّوسُ", translit: "Al Quddus", en: "The Purest", ur: "Har aib se paak" },
  { n: 5, arabic: "السَّلاَمُ", translit: "As Salaam", en: "The Source of Peace", ur: "Salamati ka sar-chashma" },
  { n: 6, arabic: "الْمُؤْمِنُ", translit: "Al Mu'min", en: "The inspirer of faith", ur: "Imaan ata karne wala" },
  { n: 7, arabic: "الْمُهَيْمِنُ", translit: "Al Muhaymin", en: "The Guardian", ur: "Nigehbaan" },
  { n: 8, arabic: "الْعَزِيزُ", translit: "Al Azeez", en: "The Precious / The Most Mighty", ur: "Bahut qadr wala, sab par ghalib" },
  { n: 9, arabic: "الْجَبَّارُ", translit: "Al Jabbaar", en: "The Compeller", ur: "Apna hukm nafiz karne wala" },
  { n: 10, arabic: "الْمُتَكَبِّرُ", translit: "Al Mutakabbir", en: "The Greatest", ur: "Sab se bara" },
  { n: 11, arabic: "الْخَالِقُ", translit: "Al Khaaliq", en: "The Creator", ur: "Paida karne wala" },
  { n: 12, arabic: "الْبَارِئُ", translit: "Al Baari", en: "The Maker of Order", ur: "Tarteeb aur nizam se banane wala" },
  { n: 13, arabic: "الْمُصَوِّرُ", translit: "Al Musawwir", en: "The Shaper of Beauty", ur: "Khoobsurat soorat dene wala" },
  { n: 14, arabic: "الْغَفَّارُ", translit: "Al Ghaffaar", en: "The Forgiving", ur: "Bahut bakhshne wala" },
  { n: 15, arabic: "الْقَهَّارُ", translit: "Al Qahhaar", en: "The Subduer", ur: "Sab ko apne qaboo mein rakhne wala" },
  { n: 16, arabic: "الْوَهَّابُ", translit: "Al Wahhaab", en: "The Giver of All", ur: "Sab kuch ata karne wala" },
  { n: 17, arabic: "الرَّزَّاقُ", translit: "Ar Razzaaq", en: "The Sustainer", ur: "Rizq dene wala" },
  { n: 18, arabic: "الْفَتَّاحُ", translit: "Al Fattaah", en: "The Opener", ur: "Kholne wala" },
  { n: 19, arabic: "اَلْعَلِيْمُ", translit: "Al 'Aleem", en: "The Knower of all", ur: "Sab kuch jaanne wala" },
  { n: 20, arabic: "الْقَابِضُ", translit: "Al Qaabid", en: "The Constrictor", ur: "Tangi karne wala" },
  { n: 21, arabic: "الْبَاسِطُ", translit: "Al Baasit", en: "The Reliever", ur: "Kushadgi aur rahat dene wala" },
  { n: 22, arabic: "الْخَافِضُ", translit: "Al Khaafid", en: "The Abaser", ur: "Past karne wala" },
  { n: 23, arabic: "الرَّافِعُ", translit: "Ar Raafi'", en: "The Exalter", ur: "Buland karne wala" },
  { n: 24, arabic: "الْمُعِزُّ", translit: "Al Mu'iz", en: "The Bestower of Honour", ur: "Izzat dene wala" },
  { n: 25, arabic: "المُذِلُّ", translit: "Al Mudhil", en: "The Humiliator", ur: "Zillat dene wala" },
  { n: 26, arabic: "السَّمِيعُ", translit: "As Samee'", en: "The Hearer of all", ur: "Sab kuch sunne wala" },
  { n: 27, arabic: "الْبَصِيرُ", translit: "Al Baseer", en: "The Seer of all", ur: "Sab kuch dekhne wala" },
  { n: 28, arabic: "الْحَكَمُ", translit: "Al Hakam", en: "The Judge", ur: "Faisla karne wala" },
  { n: 29, arabic: "الْعَدْلُ", translit: "Al 'Adl", en: "The Just", ur: "Poora insaf karne wala" },
  { n: 30, arabic: "اللَّطِيفُ", translit: "Al Lateef", en: "The Subtle One", ur: "Bareek-been, bahut latif" },
  { n: 31, arabic: "الْخَبِيرُ", translit: "Al Khabeer", en: "The All Aware", ur: "Har baat se ba-khabar" },
  { n: 32, arabic: "الْحَلِيمُ", translit: "Al Haleem", en: "The Forebearing", ur: "Bahut burdbaar" },
  { n: 33, arabic: "الْعَظِيمُ", translit: "Al 'Azeem", en: "The Maginificent", ur: "Azmat wala" },
  { n: 34, arabic: "الْغَفُورُ", translit: "Al Ghafoor", en: "The Great Forgiver", ur: "Bahut zyada bakhshne wala" },
  { n: 35, arabic: "الشَّكُورُ", translit: "Ash Shakoor", en: "The Rewarder of Thankfulness", ur: "Shukr ki qadr karne aur badla dene wala" },
  { n: 36, arabic: "الْعَلِيُّ", translit: "Al 'Aliyy", en: "The Highest", ur: "Sab se buland" },
  { n: 37, arabic: "الْكَبِيرُ", translit: "Al Kabeer", en: "The Greatest", ur: "Sab se bara" },
  { n: 38, arabic: "الْحَفِيظُ", translit: "Al Hafeez", en: "The Preserver", ur: "Hifazat karne wala" },
  { n: 39, arabic: "المُقيِت", translit: "Al Muqeet", en: "The Nourisher", ur: "Ghiza aur quwwat dene wala" },
  { n: 40, arabic: "الْحسِيبُ", translit: "Al Haseeb", en: "The Reckoner", ur: "Hisaab lene wala" },
  { n: 41, arabic: "الْجَلِيلُ", translit: "Al Jaleel", en: "The Majestic", ur: "Jalal wala" },
  { n: 42, arabic: "الْكَرِيمُ", translit: "Al Kareem", en: "The Generous", ur: "Bahut karam karne wala" },
  { n: 43, arabic: "الرَّقِيبُ", translit: "Ar Raqeeb", en: "The Watchful One", ur: "Nigrani karne wala" },
  { n: 44, arabic: "الْمُجِيبُ", translit: "Al Mujeeb ", en: "The Responder to Prayer", ur: "Dua qabool karne wala" },
  { n: 45, arabic: "الْوَاسِعُ", translit: "Al Waasi'", en: "The All Comprehending", ur: "Har cheez ko apne ihaate mein lene wala" },
  { n: 46, arabic: "الْحَكِيمُ", translit: "Al Hakeem", en: "The Perfectly Wise", ur: "Kaamil hikmat wala" },
  { n: 47, arabic: "الْوَدُودُ", translit: "Al Wudood", en: "The Loving One", ur: "Mohabbat karne wala" },
  { n: 48, arabic: "الْمَجِيدُ", translit: "Al Majeed", en: "The Most Glorious One", ur: "Sab se zyada shaan wala" },
  { n: 49, arabic: "الْبَاعِثُ", translit: "Al Baa'ith", en: "The Resurrector", ur: "Dobara zinda karne wala" },
  { n: 50, arabic: "الشَّهِيدُ", translit: "Ash Shaheed", en: "The Witness", ur: "Gawah" },
  { n: 51, arabic: "الْحَقُّ", translit: "Al Haqq", en: "The Truth", ur: "Haq, sachcha" },
  { n: 52, arabic: "الْوَكِيلُ", translit: "Al Wakeel", en: "The Trustee", ur: "Kaarsaaz, jis par bharosa kiya jaye" },
  { n: 53, arabic: "الْقَوِيُّ", translit: "Al Qawiyy", en: "The Possessor of all strength", ur: "Har quwwat ka maalik" },
  { n: 54, arabic: "الْمَتِينُ", translit: "Al Mateen", en: "The Forceful", ur: "Nihayat mazboot quwwat wala" },
  { n: 55, arabic: "الْوَلِيُّ", translit: "Al Waliyy", en: "The Protector", ur: "Himayat karne wala" },
  { n: 56, arabic: "الْحَمِيدُ", translit: "Al Hameed", en: "The Praised", ur: "Tareef ke laaiq" },
  { n: 57, arabic: "الْمُحْصِي", translit: "Al Muhsi", en: "The Appraiser", ur: "Har cheez ka shumaar karne wala" },
  { n: 58, arabic: "الْمُبْدِئُ", translit: "Al Mubdi", en: "The Originator", ur: "Pehli baar paida karne wala" },
  { n: 59, arabic: "الْمُعِيدُ", translit: "Al Mu'eed", en: "The Restorer", ur: "Dobara lautane wala" },
  { n: 60, arabic: "الْمُحْيِي", translit: "Al Muhiy", en: "The Giver of life", ur: "Zindagi dene wala" },
  { n: 61, arabic: "اَلْمُمِيتُ", translit: "Al Mumeet", en: "The Taker of life", ur: "Maut dene wala" },
  { n: 62, arabic: "الْحَيُّ", translit: "Al Haiyy", en: "The Ever Living", ur: "Hamesha zinda" },
  { n: 63, arabic: "الْقَيُّومُ", translit: "Al Qayyoom", en: "The Self Existing", ur: "Apne aap qaim rehne wala" },
  { n: 64, arabic: "الْوَاجِدُ", translit: "Al Waajid", en: "The Finder", ur: "Paane wala" },
  { n: 65, arabic: "الْمَاجِدُ", translit: "Al Maajid", en: "The Glorious", ur: "Shaan wala" },
  { n: 66, arabic: "الْواحِدُ", translit: "Al Waahid", en: "The Only One", ur: "Akela, yakta" },
  { n: 67, arabic: "اَلاَحَدُ", translit: "Al Ahad", en: "The One", ur: "Ek" },
  { n: 68, arabic: "الصَّمَدُ", translit: "As Samad", en: "The Supreme Provider", ur: "Sab ki haajat poori karne wala" },
  { n: 69, arabic: "الْقَادِرُ", translit: "Al Qaadir", en: "The Powerful", ur: "Qudrat wala" },
  { n: 70, arabic: "الْمُقْتَدِرُ", translit: "Al Muqtadir", en: "The Creator of all power", ur: "Har qudrat paida karne wala" },
  { n: 71, arabic: "الْمُقَدِّمُ", translit: "Al Muqaddim", en: "The Expediter", ur: "Aage karne wala" },
  { n: 72, arabic: "الْمُؤَخِّرُ", translit: "Al Mu’akhir", en: "The Delayer", ur: "Peeche karne wala" },
  { n: 73, arabic: "الأوَّلُ", translit: "Al Awwal", en: "The First", ur: "Sab se pehla" },
  { n: 74, arabic: "الآخِرُ", translit: "Al Aakhir", en: "The Last", ur: "Sab se aakhri" },
  { n: 75, arabic: "الظَّاهِرُ", translit: "Az Zaahir", en: "The Manifest", ur: "Zaahir" },
  { n: 76, arabic: "الْبَاطِنُ", translit: "Al Baatin", en: "The Hidden", ur: "Posheeda" },
  { n: 77, arabic: "الْوَالِي", translit: "Al Waali", en: "The Governor", ur: "Intizam chalane wala" },
  { n: 78, arabic: "الْمُتَعَالِي", translit: "Al Muta’ali", en: "The Supreme One", ur: "Sab se baala-tar" },
  { n: 79, arabic: "الْبَرُّ", translit: "Al Barr", en: "The Doer of Good", ur: "Bhalai karne wala" },
  { n: 80, arabic: "التَّوَابُ", translit: "At Tawwaab", en: "The Guide to Repentence", ur: "Tauba ki taraf rehnumai karne wala" },
  { n: 81, arabic: "الْمُنْتَقِمُ", translit: "Al Muntaqim", en: "The Avenger", ur: "Badla lene wala" },
  { n: 82, arabic: "العَفُوُّ", translit: "Al Afuww", en: "The Forgiver", ur: "Maaf karne wala" },
  { n: 83, arabic: "الرَّؤُوفُ", translit: "Ar Ra’oof", en: "The Clement", ur: "Bahut shafqat karne wala" },
  { n: 84, arabic: "مَالِكُ الْمُلْكِ", translit: "Maalik Ul Mulk", en: "The Owner / Soverign of All", ur: "Saari badshahat ka maalik" },
  { n: 85, arabic: "ذُوالْجَلاَلِ وَالإكْرَامِ", translit: "Dhu Al Jalaali Wa Al Ikraam", en: "Possessor of Majesty and Bounty", ur: "Jalal aur karam ka maalik" },
  { n: 86, arabic: "الْمُقْسِطُ", translit: "Al Muqsit", en: "The Equitable One", ur: "Insaf karne wala" },
  { n: 87, arabic: "الْجَامِعُ", translit: "Al Jaami'", en: "The Gatherer", ur: "Jama karne wala" },
  { n: 88, arabic: "الْغَنِيُّ", translit: "Al Ghaniyy", en: "The Rich One", ur: "Ghani, kisi ka mohtaaj nahin" },
  { n: 89, arabic: "الْمُغْنِي", translit: "Al Mughi", en: "The Enricher", ur: "Ghani karne wala" },
  { n: 90, arabic: "اَلْمَانِعُ", translit: "Al Maani'", en: "The Preventer of harm", ur: "Nuqsan se rokne wala" },
  { n: 91, arabic: "الضَّارَّ", translit: "Ad Daaarr", en: "The Creator of the harmful", ur: "Nuqsan deh cheezon ka khaliq" },
  { n: 92, arabic: "النَّافِعُ", translit: "An Naafi’", en: "The Bestower of Benefits", ur: "Faida pohanchane wala" },
  { n: 93, arabic: "النُّورُ", translit: "An Noor", en: "The Light", ur: "Noor" },
  { n: 94, arabic: "الْهَادِي", translit: "Al Haadi", en: "The Guider", ur: "Hidayat dene wala" },
  { n: 95, arabic: "الْبَدِيعُ", translit: "Al Badi'", en: "The Originator", ur: "Nayi cheez ijaad karne wala" },
  { n: 96, arabic: "اَلْبَاقِي", translit: "Al Baaqi", en: "The Everlasting One", ur: "Hamesha baqi rehne wala" },
  { n: 97, arabic: "الْوَارِثُ", translit: "Al Waarith", en: "The Inhertior", ur: "Sab ka waaris" },
  { n: 98, arabic: "الرَّشِيدُ", translit: "Ar Rasheed", en: "The Most Righteous Guide", ur: "Seedhi raah dikhane wala" },
  { n: 99, arabic: "الصَّبُورُ", translit: "As Saboor", en: "The Patient One", ur: "Bahut sabr wala" },
];

export const asmaByNumber = (n: number): AsmaName | undefined => ASMA[n - 1]?.n === n ? ASMA[n - 1] : ASMA.find((a) => a.n === n);

/* ───────────────────────── search ───────────────────────── */

/** Lower-case, strip Latin accents + Arabic diacritics/tatweel, unify alef forms, drop apostrophes/hyphens, collapse spaces. */
export function normalise(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـۖ-ۭ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .replace(/['’‘`ʿʾ-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Spelling-tolerant key: no spaces, ee→i, oo→u, doubled letters collapsed ("Ar-Raheem" ≈ "arrahim" ≈ "rahim"). */
export function looseKey(s: string): string {
  return normalise(s).replace(/\s+/g, "").replace(/ee/g, "i").replace(/oo/g, "u").replace(/(.)\1+/g, "$1");
}

/** Search by number (exact), Arabic, transliteration, English or Roman Urdu meaning. */
export function searchAsma(query: string, list: readonly AsmaName[] = ASMA): AsmaName[] {
  const q = query.trim();
  if (!q) return [...list];
  if (/^\d+$/.test(q)) return list.filter((a) => a.n === Number(q));
  const k = looseKey(q);
  if (!k) return [...list];
  return list.filter((a) => [a.arabic, a.translit, a.en, a.ur].some((f) => looseKey(f).includes(k)));
}

/* ───────────────────────── days & seeds ───────────────────────── */

/** Whole days since 1970-01-01 for a YYYY-MM-DD key (timezone-independent). */
export const dayIndex = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);

/** Deterministic "Name of the day": cycles through all 99 names, one per calendar day. */
export function nameOfDay(day: string): AsmaName {
  const i = dayIndex(day);
  return ASMA[((i % ASMA.length) + ASMA.length) % ASMA.length];
}

/** Stable numeric seed for a day, so server and client produce the same quiz. */
export const daySeed = (day: string) => (Math.imul(dayIndex(day) + 1, 2654435761) >>> 0) || 1;

/** First name (in order 1..99) not yet in `learned`; undefined when all are learned. */
export const nextUnlearned = (learned: ReadonlySet<number>) => ASMA.find((a) => !learned.has(a.n));

/* ───────────────────────── quiz ───────────────────────── */

export type AsmaQuizDir = "ar2meaning" | "meaning2ar";
/** A language-neutral question: options are name numbers; `answer` indexes into `options`. */
export interface AsmaQuizItem { id: string; n: number; dir: AsmaQuizDir; options: number[]; answer: number }

const meaningKey = (a: AsmaName) => a.en.trim().toLowerCase();
/** Names with distinct English meanings (the dataset repeats a few, e.g. "The Greatest"), so options never look identical. */
function distinctPool(answer: AsmaName): AsmaName[] {
  const seen = new Set<string>([meaningKey(answer)]);
  const out: AsmaName[] = [];
  for (const a of ASMA) { const k = meaningKey(a); if (!seen.has(k)) { seen.add(k); out.push(a); } }
  return out;
}

/**
 * Build `count` multiple-choice questions (4 options) alternating both directions, deterministic for `seed`.
 * `pool` restricts which names are asked about (e.g. learned names); distractors always come from all 99.
 */
export function buildAsmaQuiz(seed: number, count = 10, pool: readonly AsmaName[] = ASMA): AsmaQuizItem[] {
  const src = pool.length >= count ? pool : ASMA;
  const names = shuffle([...src], seed).slice(0, count);
  return names.map((a, i) => {
    const dir: AsmaQuizDir = (i + (seed & 1)) % 2 === 0 ? "ar2meaning" : "meaning2ar";
    const wrong = distractors(distinctPool(a), a, 3, (seed + i * 7919 + a.n * 104729) >>> 0);
    const options = shuffle([a, ...wrong], (seed ^ (a.n * 31 + i * 977)) >>> 0).map((x) => x.n);
    return { id: `name-${a.n}-${dir}`, n: a.n, dir, options, answer: options.indexOf(a.n) };
  });
}

/** Convert a quiz item into the app-wide QuizQ shape (bilingual, with source) so other modules can reuse it. */
export function asmaQuizQ(item: AsmaQuizItem): QuizQ {
  const a = asmaByNumber(item.n)!;
  const opts = item.options.map((n) => asmaByNumber(n)!);
  const ar2m = item.dir === "ar2meaning";
  return {
    id: item.id,
    q: ar2m
      ? { en: `What does ${a.translit.trim()} (${a.arabic}) mean?`, "ur-Latn": `${a.translit.trim()} (${a.arabic}) ka matlab kya hai?` }
      : { en: `Which name means “${a.en}”?`, "ur-Latn": `Kis naam ka matlab “${a.ur}” hai?` },
    options: ar2m
      ? { en: opts.map((o) => o.en), "ur-Latn": opts.map((o) => o.ur) }
      : { en: opts.map((o) => `${o.arabic} — ${o.translit.trim()}`), "ur-Latn": opts.map((o) => `${o.arabic} — ${o.translit.trim()}`) },
    answer: item.answer,
    explanation: { en: `${a.translit.trim()} (${a.arabic}): “${a.en}”.`, "ur-Latn": `${a.translit.trim()} (${a.arabic}): “${a.ur}” (English: “${a.en}”).` },
    source: ASMA_SOURCE.name,
  };
}

/** Ready-made bilingual questions for other modules (e.g. the general quiz page). */
export const ASMA_QUIZ = (seed: number, count = 10): QuizQ[] => buildAsmaQuiz(seed, count).map(asmaQuizQ);
