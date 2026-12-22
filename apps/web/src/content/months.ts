import type { Lang, Localized } from "@/i18n";
import type { QuizQ } from "./quiz-types";

/**
 * The twelve Hijri months — year-round guidance.
 *
 * Rules this file follows (see months.test.ts):
 * - No Quranic Arabic is stored here. Quran passages are references only and are loaded by <QuranPassage>.
 * - Every entry is tagged with exactly ONE type and carries at least one source.
 *   established         → supported by the Quran or an authentic hadith
 *   historical          → an event reported by classical sources (dates as commonly reported; they vary)
 *   cultural            → a community custom without a specific textual basis
 *   scholarlyDifference → scholars differ (about the date, the authenticity of narrations, or the practice)
 * - Every hadith below was checked against the open hadith-api dataset (github.com/fawazahmed0/hadith-api,
 *   editions eng-bukhari, eng-muslim, eng-abudawud, eng-tirmidhi, eng-nasai, eng-ibnmajah). Numbers are the
 *   dataset's `hadithnumber`; grades are the ones that dataset shows. Bukhari numbers match sunnah.com;
 *   the dataset's Sahih Muslim numbering differs from some printed editions.
 * - Goals, reflections and summaries are editorial suggestions by Noor, not rulings and not reward claims.
 * - Roman Urdu text is an unreviewed draft (the UI shows <DraftNote/>).
 */

export type EntryType = "established" | "historical" | "cultural" | "scholarlyDifference";
export const ENTRY_TYPES: EntryType[] = ["established", "historical", "cultural", "scholarlyDifference"];

export type HadithCollection = "bukhari" | "muslim" | "abudawud" | "tirmidhi" | "nasai" | "ibnmajah";
export const COLLECTION_NAMES: Record<HadithCollection, string> = {
  bukhari: "Sahih al-Bukhari", muslim: "Sahih Muslim", abudawud: "Sunan Abi Dawud",
  tirmidhi: "Jami' al-Tirmidhi", nasai: "Sunan al-Nasa'i", ibnmajah: "Sunan Ibn Majah",
};

export type Source =
  | { kind: "quran"; surah: number; from: number; to: number }
  /** `grade` = the grading(s) the hadith-api dataset shows (absent for Bukhari/Muslim, which carry none there). */
  | { kind: "hadith"; collection: HadithCollection; number: number; grade?: string }
  /** A named classical / scholarly reference, or a transparent statement (e.g. "no textual basis"). */
  | { kind: "note"; ref: Localized<string> };

export type Section = "significance" | "days" | "fasting" | "history" | "culture" | "differences";
export const SECTIONS: Section[] = ["significance", "days", "fasting", "history", "differences", "culture"];

export interface MonthEntry {
  id: string;
  type: EntryType;
  section: Section;
  title: Localized<string>;
  text: Localized<string>;
  sources: Source[];
  /** Hijri day this entry marks on the calendar (optional). */
  day?: number;
  /** Last day of a range (inclusive); clamped to the month's length. */
  toDay?: number;
  /** Shown in the yearly overview / share card. */
  key?: boolean;
}

export interface QuranRef { surah: number; from: number; to: number }
export interface Reflection { text: Localized<string>; dua?: QuranRef }
export interface JourneyLink { href: string; label: Localized<string> }

export interface HijriMonth {
  n: number;
  id: string;
  name: string;
  /** The month's name in Arabic (a name, not Quranic text). */
  arabic: string;
  sacred: boolean;
  /** Linguistic meaning, only where well attested. */
  meaning?: Localized<string>;
  meaningSource?: string;
  /** Shown when the meaning is not given because explanations vary. */
  meaningNote?: Localized<string>;
  /** Editorial one-liner. */
  summary: Localized<string>;
  /** Transparent statement when no specific virtue or act is established for the month. */
  noSpecificVirtue?: Localized<string>;
  entries: MonthEntry[];
  goals: Localized<string>[];
  reflections: Reflection[];
  journey: JourneyLink[];
}

const L = (en: string, ur: string): Localized<string> => ({ en, "ur-Latn": ur });
const q = (surah: number, from: number, to = from): Source => ({ kind: "quran", surah, from, to });
const h = (collection: HadithCollection, number: number, grade?: string): Source => ({ kind: "hadith", collection, number, ...(grade ? { grade } : {}) });
const note = (en: string, ur: string): Source => ({ kind: "note", ref: L(en, ur) });

const SOURCES_VARY = L("Explanations of this name's origin vary among Arabic lexicographers, so none is given here.", "Is naam ki asal ke baare mein lughat ke ulama ki wazahatein mukhtalif hain, is liye yahan koi ek maani nahin diya gaya.");
const DATES_VARY = (en: string, ur: string) => note(`${en} — dates as commonly reported; classical sources vary.`, `${ur} — tareekhein jaise aam taur par riwayat hoti hain; qadeem maakhaz mein ikhtilaf hai.`);

// ───────────────────────────── Month-start explanation (moon sighting) ─────────────────────────────
export const MOON_SIGHTING = {
  title: L("Why dates may differ by a day or two", "Tareekhein ek do din aage peeche kyun ho sakti hain"),
  text: L(
    "Each Hijri month begins with the new crescent moon. The Prophet ﷺ told Muslims to begin and end Ramadan on sighting the crescent and to complete thirty days when it cannot be seen, and said a month is sometimes 29 and sometimes 30 days. The dates in Noor are calculated (Umm al-Qura); your local moon-sighting authority may announce a month a day earlier or later, and different regions can start on different days. If your community's date differs, adjust it in Settings.",
    "Har Hijri mahina naye chaand (hilal) se shuru hota hai. Nabi ﷺ ne farmaya ke chaand dekh kar Ramzan shuru karo aur chaand dekh kar khatam karo, aur agar chaand nazar na aaye to tees din poore karo; aur yeh bhi farmaya ke mahina kabhi 29 aur kabhi 30 din ka hota hai. Noor mein tareekhein hisaab se (Umm al-Qura) di gayi hain; aap ke ilaqe ki ruyat-e-hilal committee ek din pehle ya baad ka elaan kar sakti hai, aur mukhtalif ilaqon mein mahina mukhtalif din shuru ho sakta hai. Agar aap ki community ki tareekh mukhtalif ho to Settings mein adjust kar lein.",
  ),
  sources: [q(2, 189), q(10, 5), h("bukhari", 1909), h("bukhari", 1913), h("muslim", 2528)] as Source[],
};

/** Sunnah fasts that apply in every month (shown on the guidance page under "Every month"). */
export const EVERY_MONTH: MonthEntry[] = [
  {
    id: "all-mon-thu", type: "established", section: "fasting",
    title: L("Mondays and Thursdays", "Peer aur Jumeraat ke roze"),
    text: L("The Prophet ﷺ fasted on Mondays and Thursdays and said deeds are presented on those days and he liked his deeds to be presented while fasting. Asked about Monday, he said it was the day he was born and the day revelation came to him.",
      "Nabi ﷺ Peer aur Jumeraat ka roza rakhte thay aur farmaya ke in dinon mein aamaal pesh kiye jaate hain aur mujhe pasand hai ke mere aamaal roze ki haalat mein pesh hon. Peer ke baare mein poocha gaya to farmaya ke is din meri wiladat hui aur isi din mujh par wahi utri."),
    sources: [h("tirmidhi", 747, "Al-Albani: Sahih; Bashar Awad Maarouf: Hasan"), h("nasai", 2358, "Al-Albani: Hasan Sahih"), h("muslim", 2747)],
  },
  {
    id: "all-bid", type: "established", section: "fasting", day: 13, toDay: 15,
    title: L("The 'white days' (13th, 14th, 15th)", "Ayyam-e-beez (13, 14, 15 tareekh)"),
    text: L("The Prophet ﷺ told Abu Dharr: when you fast three days of a month, fast the 13th, 14th and 15th. (In Dhu al-Hijjah the 13th is a day of tashriq, on which fasting is not done.)",
      "Nabi ﷺ ne Hazrat Abu Dharr se farmaya: jab mahine mein teen roze rakho to 13, 14 aur 15 tareekh ko rakho. (Zul Hijjah mein 13 tareekh ayyam-e-tashreeq mein se hai, us din roza nahin rakha jaata.)"),
    sources: [h("tirmidhi", 761, "Al-Albani: Hasan Sahih; Bashar Awad Maarouf: Hasan"), h("nasai", 2422, "Al-Albani: Hasan"), h("muslim", 2677)],
  },
];

// ───────────────────────────────────────────── Months ─────────────────────────────────────────────
export const MONTHS: HijriMonth[] = [
  {
    n: 1, id: "muharram", name: "Muharram", arabic: "مُحَرَّم", sacred: true,
    meaning: L("“Made sacred / forbidden” — one of the four sacred months.", "“Hurmat wala / mamnoo” — chaar hurmat wale mahinon mein se ek."),
    meaningSource: "Arabic root ḥ-r-m; the sacred months: Quran 9:36",
    summary: L("A sacred month that opens the Hijri year; the Prophet ﷺ called fasting in it the best fasting after Ramadan.", "Hijri saal ka pehla, hurmat wala mahina; Nabi ﷺ ne is ke rozon ko Ramzan ke baad sab se afzal roze farmaya."),
    entries: [
      { id: "muh-sacred", type: "established", section: "significance", key: true,
        title: L("One of the four sacred months", "Chaar hurmat wale mahinon mein se ek"),
        text: L("Allah says the number of months is twelve, four of them sacred, and tells believers not to wrong themselves in them. The Prophet ﷺ named them: Dhu al-Qa'dah, Dhu al-Hijjah, Muharram and Rajab.",
          "Allah farmata hai ke mahinon ki ginti baara hai, jin mein chaar hurmat wale hain, aur un mein apne upar zulm na karo. Nabi ﷺ ne in ke naam bataye: Zul Qadah, Zul Hijjah, Muharram aur Rajab."),
        sources: [q(9, 36), h("bukhari", 4662)] },
      { id: "muh-fast", type: "established", section: "fasting",
        title: L("Fasting in Muharram", "Muharram ke roze"),
        text: L("The Prophet ﷺ said the most excellent fasting after Ramadan is in Allah's month, al-Muharram.", "Nabi ﷺ ne farmaya: Ramzan ke baad sab se afzal roza Allah ke mahine Muharram ka hai."),
        sources: [h("muslim", 2755)] },
      { id: "muh-ashura", type: "established", section: "days", day: 10, key: true,
        title: L("The Day of 'Ashura (10th)", "Youm-e-Ashura (10 Muharram)"),
        text: L("In Madinah the Prophet ﷺ found the Jews fasting this day because Allah saved Musa and the Children of Israel; he said “We have more right to Musa”, fasted it and told Muslims to fast. After Ramadan was prescribed it became optional. He said he hoped fasting it expiates the sins of the previous year.",
          "Madina mein Nabi ﷺ ne dekha ke Yahood is din roza rakhte hain kyunke Allah ne is din Hazrat Musa aur Bani Israel ko nijaat di thi; aap ne farmaya “Musa par hamara haq ziyada hai”, khud roza rakha aur Musalmanon ko hukm diya. Ramzan farz hone ke baad yeh roza ikhtiyari ho gaya. Aap ne farmaya ke mujhe Allah se umeed hai ke yeh pichle saal ke gunahon ka kaffara banega."),
        sources: [h("bukhari", 2004), h("bukhari", 2002), h("muslim", 2747), q(26, 63, 66)] },
      { id: "muh-tasua", type: "established", section: "days", day: 9,
        title: L("The 9th with 'Ashura", "Ashura ke saath 9 Muharram"),
        text: L("The Prophet ﷺ said that if he lived to the next year he would fast the 9th as well; he passed away before it came.", "Nabi ﷺ ne farmaya ke agar main agle saal zinda raha to 9 tareekh ka roza bhi rakhunga; magar agla saal aane se pehle aap ka wisaal ho gaya."),
        sources: [h("muslim", 2667)] },
      { id: "muh-calendar", type: "historical", section: "history", day: 1,
        title: L("The Hijri calendar and the new year", "Hijri calendar aur naya saal"),
        text: L("The Companions dated the Muslim calendar from the Prophet's ﷺ arrival in Madinah, not from his call to prophethood or his death. Classical historians report that this was settled in the time of 'Umar, with Muharram counted as the first month.",
          "Sahaba ne Musalmanon ke calendar ki ibtida Nabi ﷺ ke Madina aane se ki, nabuwwat ya wisaal se nahin. Qadeem moarrikheen riwayat karte hain ke yeh faisla Hazrat Umar ke daur mein hua aur Muharram ko pehla mahina mana gaya."),
        sources: [h("bukhari", 3934), DATES_VARY("al-Tabari, Tarikh al-Rusul wa al-Muluk", "al-Tabari, Tarikh al-Rusul wal Muluk")] },
      { id: "muh-karbala", type: "historical", section: "history",
        title: L("Karbala (61 AH)", "Karbala (61 Hijri)"),
        text: L("Al-Husayn ibn 'Ali, the Prophet's ﷺ grandson, was martyred at Karbala on 10 Muharram 61 AH, as reported by the classical historians.", "Nabi ﷺ ke nawase Hazrat Husain bin Ali 10 Muharram 61 Hijri ko Karbala mein shaheed hue, jaisa ke qadeem moarrikheen ne riwayat kiya hai."),
        sources: [DATES_VARY("al-Tabari, Tarikh al-Rusul wa al-Muluk", "al-Tabari, Tarikh al-Rusul wal Muluk")] },
      { id: "muh-newyear-custom", type: "cultural", section: "culture",
        title: L("New-year greetings and local Muharram customs", "Naye saal ki mubarakbad aur Muharram ke maqami rasm-o-riwaj"),
        text: L("Exchanging new-year greetings, special dishes and other local customs around Muharram vary by region. No specific act of worship is established for the first of Muharram.", "Naye saal ki mubarakbad, khaas khane aur Muharram ke doosre maqami riwaj ilaqe ke hisaab se mukhtalif hain. 1 Muharram ke liye koi khaas ibadat saabit nahin."),
        sources: [note("Community custom — no specific textual basis", "Maqami riwaj — koi khaas nass (daleel) nahin")] },
    ],
    goals: [
      L("Fast the 9th and 10th of Muharram (or the 10th and 11th if you prefer).", "9 aur 10 Muharram ka roza rakhein (ya 10 aur 11)."),
      L("Pick one extra voluntary fast this month.", "Is mahine ek izafi nafli roza rakhein."),
      L("Read the story of Musa and the rescue from Pharaoh.", "Hazrat Musa aur Firaun se nijaat ka qissa parhein."),
    ],
    reflections: [
      { text: L("A new Hijri year: what one habit do you want to carry from last year, and one to leave behind?", "Naya Hijri saal: pichle saal ki kaunsi ek aadat saath rakhni hai aur kaunsi chhorni hai?") },
      { text: L("Musa trusted Allah at the edge of the sea. Where do you need that trust now?", "Hazrat Musa ne samandar ke kinare Allah par bharosa kiya. Aap ko aaj kahan aise bharose ki zaroorat hai?"), dua: { surah: 28, from: 24, to: 24 } },
    ],
    journey: [
      { href: "/stories/musa", label: L("Story of Musa", "Hazrat Musa ka qissa") },
      { href: "/quran/9", label: L("Read Surah al-Tawbah (9:36)", "Surah Tauba parhein (9:36)") },
      { href: "/fasting", label: L("Plan your 'Ashura fasts", "Ashura ke roze plan karein") },
      { href: "/duas", label: L("Du'as of the prophets", "Anbiya ki duaein") },
    ],
  },
  {
    n: 2, id: "safar", name: "Safar", arabic: "صَفَر", sacred: false,
    meaningNote: SOURCES_VARY,
    summary: L("An ordinary month — and the Prophet ﷺ explicitly rejected the belief that Safar brings bad luck.", "Ek aam mahina — aur Nabi ﷺ ne saaf taur par is aqeede ko radd kiya ke Safar manhoos hai."),
    noSpecificVirtue: L("No specific virtue, fast or prayer is established for Safar. What is established is that it is not unlucky.", "Safar ke liye koi khaas fazilat, roza ya namaz saabit nahin. Jo saabit hai woh yeh ke yeh mahina manhoos nahin."),
    entries: [
      { id: "saf-omen", type: "established", section: "significance", key: true,
        title: L("No bad omen in Safar", "Safar mein koi nahusat nahin"),
        text: L("The Prophet ﷺ said: there is no 'adwa (contagion by itself), no tiyara (evil omen), no hama and no Safar — rejecting the pre-Islamic superstitions, including that Safar is ill-omened.",
          "Nabi ﷺ ne farmaya: koi bimari khud ba khud nahin lagti, koi badshuguni nahin, koi hama nahin aur koi Safar (ki nahusat) nahin — yani jahiliyat ke tauhumaat, jin mein Safar ko manhoos samajhna bhi shaamil tha, radd kar diye."),
        sources: [h("bukhari", 5757), h("muslim", 5788)] },
      { id: "saf-nasi", type: "established", section: "significance",
        title: L("Shifting the sacred months was condemned", "Hurmat wale mahinon ko aage peeche karna mazmoom tha"),
        text: L("Before Islam some Arabs postponed the sacred months to suit themselves — Ibn 'Abbas reports they swapped Muharram and Safar. The Quran calls this postponement an increase in disbelief.",
          "Islam se pehle kuch Arab apni marzi se hurmat wale mahine aage peeche kar dete thay — Ibn Abbas batate hain ke woh Muharram aur Safar ko badal dete thay. Quran ne is ko kufr mein izafa qarar diya."),
        sources: [q(9, 37), h("muslim", 3009)] },
      { id: "saf-custom", type: "cultural", section: "culture",
        title: L("Avoiding weddings or travel in Safar", "Safar mein shaadi ya safar se parhez"),
        text: L("In some communities people avoid weddings, travel or new ventures in Safar (or its first thirteen days). This custom has no basis and is contradicted by the hadith above.",
          "Kuch ilaqon mein log Safar (ya is ke pehle terah dinon) mein shaadi, safar ya naye kaam se parhez karte hain. Is riwaj ki koi buniyad nahin aur yeh upar wali hadith ke khilaf hai."),
        sources: [note("Custom without textual basis; contradicted by Sahih al-Bukhari 5757", "Be-buniyad riwaj; Sahih Bukhari 5757 ke khilaf")] },
    ],
    goals: [
      L("Replace one superstition you hear with the hadith of Bukhari 5757.", "Koi ek tauhum suno to us ki jagah Bukhari 5757 ki hadith yaad karein."),
      L("Keep the 'white days' fasts (13–15).", "Ayyam-e-beez (13–15) ke roze rakhein."),
      L("Learn one Name of Allah about trust, such as al-Wakil.", "Bharose se mutaliq Allah ka ek naam seekhein, jaise al-Wakeel."),
    ],
    reflections: [
      { text: L("Is there a fear or 'bad luck' belief that quietly shapes your choices?", "Kya koi khauf ya 'badqismati' ka khayal chupke se aap ke faislon par asar daal raha hai?") },
      { text: L("Ask Allah for good in both worlds instead of fearing days and months.", "Dinon aur mahinon se darne ke bajaye Allah se dono jahan ki bhalai maangein."), dua: { surah: 2, from: 201, to: 201 } },
    ],
    journey: [
      { href: "/ahadees", label: L("Browse authentic hadith", "Sahih ahadees dekhein") },
      { href: "/asma-ul-husna", label: L("Names of Allah", "Allah ke naam") },
      { href: "/adhkar", label: L("Morning & evening adhkar", "Subah o shaam ke azkaar") },
    ],
  },
  {
    n: 3, id: "rabi-al-awwal", name: "Rabi' al-Awwal", arabic: "رَبِيع الأَوَّل", sacred: false,
    meaning: L("“The first spring” (rabi' = spring). The lunar year drifts, so it no longer falls in spring.", "“Pehli bahaar” (rabi = bahaar). Qamari saal ghoomta rehta hai, is liye ab yeh zaroori nahin ke bahaar mein aaye."),
    meaningSource: "Arabic rabi' = spring",
    summary: L("The month in which, as commonly reported, the Prophet ﷺ was born, arrived in Madinah and passed away.", "Woh mahina jis mein, aam riwayat ke mutabiq, Nabi ﷺ ki wiladat hui, aap Madina pahunche aur aap ka wisaal hua."),
    noSpecificVirtue: L("No specific fast, prayer or virtue is established for Rabi' al-Awwal itself. Love of the Prophet ﷺ and following his Sunnah are for every month.", "Rabi ul Awwal ke liye khud koi khaas roza, namaz ya fazilat saabit nahin. Nabi ﷺ se mohabbat aur un ki Sunnat ki pairwi har mahine ke liye hai."),
    entries: [
      { id: "rab1-monday", type: "established", section: "fasting",
        title: L("Monday: the day of his birth", "Peer: aap ki wiladat ka din"),
        text: L("Asked about fasting on Monday, the Prophet ﷺ said it was the day he was born and the day he received revelation. This applies to every Monday of the year, not only this month.",
          "Peer ke roze ke baare mein poocha gaya to Nabi ﷺ ne farmaya: is din meri wiladat hui aur isi din mujh par wahi utri. Yeh har Peer ke liye hai, sirf is mahine ke liye nahin."),
        sources: [h("muslim", 2747)] },
      { id: "rab1-hijrah", type: "historical", section: "history", key: true,
        title: L("Arrival in Madinah (the Hijrah, 1 AH)", "Madina aamad (Hijrat, 1 Hijri)"),
        text: L("The Prophet ﷺ and Abu Bakr left Makkah, sheltered in the cave, and reached Quba and Madinah in Rabi' al-Awwal, as commonly reported. The Quran mentions the two in the cave.",
          "Nabi ﷺ aur Hazrat Abu Bakr Makkah se nikle, ghaar mein panah li, aur aam riwayat ke mutabiq Rabi ul Awwal mein Quba aur Madina pahunche. Quran ghaar mein do sathiyon ka zikr karta hai."),
        sources: [q(9, 40), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "rab1-passing", type: "historical", section: "history",
        title: L("The passing of the Prophet ﷺ (11 AH)", "Nabi ﷺ ka wisaal (11 Hijri)"),
        text: L("Classical sources report that the Prophet ﷺ passed away on a Monday in Rabi' al-Awwal, 11 AH.", "Qadeem maakhaz batate hain ke Nabi ﷺ ka wisaal Rabi ul Awwal 11 Hijri mein Peer ke din hua."),
        sources: [DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "rab1-birthdate", type: "scholarlyDifference", section: "differences", day: 12,
        title: L("The exact date of his birth", "Wiladat ki sahi tareekh"),
        text: L("Biographers commonly place the birth in Rabi' al-Awwal in the Year of the Elephant, but they report different days (the 12th is widely observed; other dates are also given). The day of the week, Monday, is established by hadith.",
          "Seerat nigaar aam taur par wiladat Aam-ul-Feel ke Rabi ul Awwal mein batate hain, magar din ke baare mein mukhtalif riwayat hain (12 tareekh aam taur par manayi jaati hai; doosri tareekhein bhi bayan hui hain). Hafte ka din, Peer, hadith se saabit hai."),
        sources: [note("Ibn Kathir, al-Bidayah wa al-Nihayah (reports the differing dates)", "Ibn Kaseer, al-Bidayah wan Nihayah (mukhtalif tareekhein naql karte hain)"), h("muslim", 2747)] },
      { id: "rab1-mawlid", type: "scholarlyDifference", section: "differences",
        title: L("Celebrating the Mawlid", "Milad manana"),
        text: L("Scholars differ about holding special celebrations for the Prophet's ﷺ birth: some regard gatherings of remembrance and praise as permissible or good, others regard a dedicated annual celebration as an innovation since the Companions did not hold one. Follow the scholars you trust and keep the month free of disputes.",
          "Nabi ﷺ ki wiladat par khaas jashn ke baare mein ulama mein ikhtilaf hai: kuch zikr aur naat ki mehfilon ko jaiz ya achha samajhte hain, aur kuch salana makhsoos jashn ko bid'at kehte hain kyunke Sahaba ne aisa nahin kiya. Jin ulama par aap ko aitmaad hai un ki pairwi karein aur is mahine ko jhagron se paak rakhein."),
        sources: [note("A well-known difference among scholars, discussed in classical and modern works", "Ulama ka mashhoor ikhtilaf, qadeem aur jadeed kutub mein zer-e-behas")] },
    ],
    goals: [
      L("Read one chapter of the Seerah each week.", "Har hafte Seerat ka ek baab parhein."),
      L("Fast Mondays this month, following his Sunnah.", "Is mahine Sunnat ke mutabiq Peer ke roze rakhein."),
      L("Send salawat on the Prophet ﷺ after each prayer.", "Har namaz ke baad Nabi ﷺ par durood bhejein."),
    ],
    reflections: [
      { text: L("Which one Sunnah of the Prophet ﷺ will you revive in your daily life this month?", "Is mahine apni rozmarra zindagi mein Nabi ﷺ ki kaunsi ek Sunnat zinda karenge?") },
      { text: L("Hijrah meant leaving the familiar for Allah. What would you leave for Him?", "Hijrat ka matlab tha Allah ke liye maanoos cheezein chhorna. Aap Us ke liye kya chhor sakte hain?"), dua: { surah: 17, from: 80, to: 80 } },
    ],
    journey: [
      { href: "/stories/muhammad", label: L("Story of the Prophet Muhammad ﷺ", "Nabi Muhammad ﷺ ka qissa") },
      { href: "/ahadees", label: L("Hadith collections", "Ahadees ke majmooe") },
      { href: "/quran/9", label: L("The cave: Quran 9:40", "Ghaar ka zikr: Quran 9:40") },
    ],
  },
  {
    n: 4, id: "rabi-al-thani", name: "Rabi' al-Thani", arabic: "رَبِيع الآخِر", sacred: false,
    meaning: L("“The second spring” (also called Rabi' al-Akhir).", "“Doosri bahaar” (Rabi ul Aakhir bhi kehte hain)."),
    meaningSource: "Arabic rabi' = spring",
    summary: L("A quiet month for steady, year-round worship.", "Musalsal, saal bhar wali ibadat ke liye ek pursukoon mahina."),
    noSpecificVirtue: L("No specific virtue, fast, prayer or event is established for Rabi' al-Thani. The year-round Sunnahs (Mondays and Thursdays, the white days) apply as in any month.", "Rabi us Saani ke liye koi khaas fazilat, roza, namaz ya waqia saabit nahin. Saal bhar ki Sunnatein (Peer aur Jumeraat, ayyam-e-beez) har mahine ki tarah yahan bhi hain."),
    entries: [
      { id: "rab2-none", type: "established", section: "significance",
        title: L("Worship that never stops", "Woh ibadat jo kabhi nahin rukti"),
        text: L("With no special season, this is a good month for the deeds the Prophet ﷺ kept all year: three fasts a month, Mondays and Thursdays.", "Koi khaas mausam na hone ki wajah se yeh un aamaal ke liye achha mahina hai jo Nabi ﷺ saal bhar karte thay: har mahine teen roze, Peer aur Jumeraat."),
        sources: [h("tirmidhi", 761, "Al-Albani: Hasan Sahih; Bashar Awad Maarouf: Hasan"), h("tirmidhi", 747, "Al-Albani: Sahih; Bashar Awad Maarouf: Hasan")] },
    ],
    goals: [
      L("Choose a small daily Quran portion and keep it all month.", "Rozana Quran ka chhota hissa muqarrar karein aur poora mahina nibhaein."),
      L("Fast the white days (13–15).", "Ayyam-e-beez (13–15) ke roze rakhein."),
      L("Memorise one short du'a from the Quran.", "Quran ki ek chhoti dua yaad karein."),
    ],
    reflections: [
      { text: L("Consistency beats intensity. Which small deed can you keep every single day?", "Musalsal amal shiddat se behtar hai. Kaunsa chhota amal aap har roz kar sakte hain?") },
      { text: L("Ask Allah to keep your heart firm after guidance.", "Allah se hidayat ke baad dil ki saabit qadmi maangein."), dua: { surah: 3, from: 8, to: 8 } },
    ],
    journey: [
      { href: "/memorize", label: L("Memorise a passage", "Koi hissa yaad karein") },
      { href: "/duas", label: L("Du'as of the Quran", "Quran ki duaein") },
      { href: "/tafseer", label: L("Explore tafseer", "Tafseer parhein") },
    ],
  },
  {
    n: 5, id: "jumada-al-ula", name: "Jumada al-Ula", arabic: "جُمَادَى الأُولَى", sacred: false,
    meaningNote: SOURCES_VARY,
    summary: L("A month with no special rites — and a reminder of the courage of the Companions at Mu'tah.", "Is mahine koi khaas ibadat nahin — aur Mu'tah mein Sahaba ki bahaduri ki yaad."),
    noSpecificVirtue: L("No specific virtue, fast or prayer is established for Jumada al-Ula.", "Jumadal Oola ke liye koi khaas fazilat, roza ya namaz saabit nahin."),
    entries: [
      { id: "jum1-mutah", type: "historical", section: "history", key: true,
        title: L("The expedition of Mu'tah (8 AH)", "Ghazwa-e-Mu'tah (8 Hijri)"),
        text: L("The Prophet ﷺ appointed Zayd ibn Harithah to command, then Ja'far, then 'Abdullah ibn Rawahah if each fell; all three were martyred. Classical sources place it in Jumada al-Ula, 8 AH.",
          "Nabi ﷺ ne Hazrat Zaid bin Harisa ko sipah salar banaya, un ke baad Hazrat Jafar aur phir Hazrat Abdullah bin Rawaha ko; teeno shaheed hue. Qadeem maakhaz is ko Jumadal Oola 8 Hijri mein batate hain."),
        sources: [h("bukhari", 4261), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
    ],
    goals: [
      L("Read about one Companion and note a lesson from his or her life.", "Kisi ek Sahabi ke baare mein parhein aur un ki zindagi ka ek sabaq likhein."),
      L("Keep Monday and Thursday fasts.", "Peer aur Jumeraat ke roze rakhein."),
      L("Give a small regular charity.", "Thora magar baqaida sadqa dein."),
    ],
    reflections: [
      { text: L("Ja'far kept the banner raised to the end. What do you hold on to when things get hard?", "Hazrat Jafar ne aakhir tak jhanda buland rakha. Mushkil waqt mein aap kis cheez ko thaame rehte hain?") },
      { text: L("Ask Allah for patience and firm feet.", "Allah se sabr aur saabit qadmi maangein."), dua: { surah: 2, from: 250, to: 250 } },
    ],
    journey: [
      { href: "/ahadees", label: L("Hadith of the expeditions", "Ghazwaat ki ahadees") },
      { href: "/charity", label: L("Track your charity", "Apna sadqa track karein") },
      { href: "/duas", label: L("Du'as for hardship", "Mushkil ki duaein") },
    ],
  },
  {
    n: 6, id: "jumada-al-akhirah", name: "Jumada al-Akhirah", arabic: "جُمَادَى الآخِرَة", sacred: false,
    meaningNote: SOURCES_VARY,
    summary: L("The month just before the sacred month of Rajab.", "Hurmat wale mahine Rajab se theek pehle ka mahina."),
    noSpecificVirtue: L("No specific virtue, fast or prayer is established for Jumada al-Akhirah.", "Jumadal Aakhirah ke liye koi khaas fazilat, roza ya namaz saabit nahin."),
    entries: [
      { id: "jum2-before-rajab", type: "established", section: "significance",
        title: L("Named in the hadith of the sacred months", "Hurmat wale mahinon ki hadith mein zikr"),
        text: L("The Prophet ﷺ described Rajab as the month “between Jumada (al-Thaniyah) and Sha'ban” — so this month marks the approach of a sacred month.",
          "Nabi ﷺ ne Rajab ko “Jumada (as-Saaniyah) aur Shaban ke darmiyan” wala mahina farmaya — yani yeh mahina ek hurmat wale mahine ki aamad ki nishani hai."),
        sources: [h("bukhari", 3197)] },
      { id: "jum2-abubakr", type: "historical", section: "history",
        title: L("The passing of Abu Bakr al-Siddiq (13 AH)", "Hazrat Abu Bakr Siddiq ki wafat (13 Hijri)"),
        text: L("Classical historians report that the first caliph, Abu Bakr, died in Jumada al-Akhirah, 13 AH.", "Qadeem moarrikheen batate hain ke pehle khalifa Hazrat Abu Bakr ki wafat Jumadal Aakhirah 13 Hijri mein hui."),
        sources: [DATES_VARY("al-Tabari, Tarikh al-Rusul wa al-Muluk", "al-Tabari, Tarikh al-Rusul wal Muluk")] },
    ],
    goals: [
      L("Prepare for the sacred months: settle one dispute or ask forgiveness from someone.", "Hurmat wale mahinon ki tayyari: koi ek naraazgi khatam karein ya kisi se maafi maangein."),
      L("Set a Quran target to reach by Ramadan.", "Ramzan tak ka Quran ka hadaf muqarrar karein."),
      L("Fast the white days.", "Ayyam-e-beez ke roze rakhein."),
    ],
    reflections: [
      { text: L("Ramadan is about three months away. What do you want to be different by then?", "Ramzan taqreeban teen mahine door hai. Tab tak aap kya badalna chahte hain?") },
      { text: L("Ask forgiveness for yourself and the believers before you.", "Apne aur pehle guzre mominon ke liye maghfirat maangein."), dua: { surah: 59, from: 10, to: 10 } },
    ],
    journey: [
      { href: "/khatam", label: L("Plan a Quran khatam", "Quran khatam ka plan") },
      { href: "/quran", label: L("Read the Quran", "Quran parhein") },
      { href: "/stories", label: L("Stories of the Prophets", "Anbiya ke qisse") },
    ],
  },
  {
    n: 7, id: "rajab", name: "Rajab", arabic: "رَجَب", sacred: true,
    meaningNote: SOURCES_VARY,
    summary: L("A sacred month — and the start of the run-up to Ramadan.", "Hurmat wala mahina — aur Ramzan ki tayyari ka aaghaz."),
    entries: [
      { id: "raj-sacred", type: "established", section: "significance", key: true,
        title: L("One of the four sacred months", "Chaar hurmat wale mahinon mein se ek"),
        text: L("Rajab is the fourth sacred month, standing alone between Jumada and Sha'ban. Allah tells believers not to wrong themselves in the sacred months.", "Rajab chautha hurmat wala mahina hai jo Jumada aur Shaban ke darmiyan akela aata hai. Allah farmata hai ke hurmat wale mahinon mein apne upar zulm na karo."),
        sources: [q(9, 36), h("bukhari", 4662)] },
      { id: "raj-tabuk", type: "historical", section: "history",
        title: L("The expedition of Tabuk (9 AH)", "Ghazwa-e-Tabook (9 Hijri)"),
        text: L("The Quran speaks of those who followed the Prophet ﷺ “in the hour of difficulty”, which commentators connect with Tabuk. Classical sources report the army set out in Rajab, 9 AH.", "Quran un logon ka zikr karta hai jinhon ne “tangi ki ghari” mein Nabi ﷺ ka saath diya, jise mufassireen Tabook se jodte hain. Qadeem maakhaz ke mutabiq lashkar Rajab 9 Hijri mein rawana hua."),
        sources: [q(9, 117), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "raj-isra", type: "scholarlyDifference", section: "differences", day: 27,
        title: L("The date of al-Isra' wa al-Mi'raj", "Isra o Meraj ki tareekh"),
        text: L("The Night Journey itself is established by the Quran. Its date is not: historians and scholars give different months and years. The 27th of Rajab is widely observed in some regions, but it is not established, and no specific act of worship is established for that night.",
          "Isra (raat ka safar) khud Quran se saabit hai, magar is ki tareekh saabit nahin: moarrikheen aur ulama mukhtalif mahine aur saal batate hain. 27 Rajab kuch ilaqon mein aam taur par manayi jaati hai, magar yeh saabit nahin, aur us raat ki koi khaas ibadat bhi saabit nahin."),
        sources: [q(17, 1), q(53, 13, 18), note("Differing dates are reported in classical sirah and history works", "Seerat aur tareekh ki qadeem kutub mein mukhtalif tareekhein manqool hain")] },
      { id: "raj-fasts", type: "scholarlyDifference", section: "differences",
        title: L("Special fasts or prayers for Rajab", "Rajab ke khaas roze ya namazein"),
        text: L("Many scholars hold that no authentic hadith establishes a fast or prayer specific to Rajab (Ibn Hajar wrote a treatise on the narrations about Rajab). Voluntary fasting as in any month, and the general honour of the sacred months, remain.",
          "Bohat se ulama ke nazdeek koi sahih hadith Rajab ke liye makhsoos roza ya namaz saabit nahin karti (Ibn Hajar ne Rajab ki riwayaat par ek risala likha). Doosre mahinon ki tarah nafli roze, aur hurmat wale mahinon ki aam azmat, apni jagah hain."),
        sources: [note("Ibn Hajar al-'Asqalani, Tabyin al-'Ajab bima warada fi Fadl Rajab", "Ibn Hajar Asqalani, Tabyeen ul Ajab bima warada fi Fazl Rajab")] },
      { id: "raj-custom", type: "cultural", section: "culture",
        title: L("Local Rajab gatherings and dishes", "Rajab ki maqami mehfilein aur pakwan"),
        text: L("Some communities hold particular gatherings, prayers or food traditions on certain Rajab dates. These are local customs, not established acts of worship.", "Kuch ilaqon mein Rajab ki makhsoos tareekhon par khaas mehfilein, namazein ya khane ki riwayat hoti hain. Yeh maqami riwaj hain, saabit shuda ibadat nahin."),
        sources: [note("Community custom — no specific textual basis", "Maqami riwaj — koi khaas nass (daleel) nahin")] },
    ],
    goals: [
      L("Start a 'Ramadan warm-up': two voluntary fasts this month.", "‘Ramzan ki tayyari’ shuru karein: is mahine do nafli roze."),
      L("Avoid one sin you struggle with — the sacred months call for extra care.", "Kisi ek gunah se bachein — hurmat wale mahine ziyada ehtiyat ka taqaza karte hain."),
      L("Read Surah al-Isra' with a tafseer.", "Surah Bani Israel tafseer ke saath parhein."),
    ],
    reflections: [
      { text: L("“Do not wrong yourselves in them.” Where are you wronging yourself?", "“In mein apne upar zulm na karo.” Aap kahan apne upar zulm kar rahe hain?") },
      { text: L("Ask Allah for mercy and right guidance in your affairs.", "Allah se apne mamlaat mein rehmat aur rehnumai maangein."), dua: { surah: 18, from: 10, to: 10 } },
    ],
    journey: [
      { href: "/quran/17", label: L("Surah al-Isra'", "Surah Bani Israel") },
      { href: "/tafseer", label: L("Tafseer", "Tafseer") },
      { href: "/fasting", label: L("Voluntary fasts", "Nafli roze") },
      { href: "/stories/muhammad", label: L("The Prophet's ﷺ life", "Nabi ﷺ ki zindagi") },
    ],
  },
  {
    n: 8, id: "shaban", name: "Sha'ban", arabic: "شَعْبَان", sacred: false,
    meaningNote: SOURCES_VARY,
    summary: L("The Prophet ﷺ fasted more in Sha'ban than in any month other than Ramadan.", "Nabi ﷺ Ramzan ke ilawa kisi mahine mein Shaban se ziyada roze nahin rakhte thay."),
    entries: [
      { id: "sha-fast", type: "established", section: "fasting", key: true,
        title: L("The month he fasted most", "Woh mahina jis mein aap sab se ziyada roze rakhte"),
        text: L("'A'ishah said she never saw him fast a whole month except Ramadan, nor fast more in any month than in Sha'ban. He told Usamah it is a month people neglect, between Rajab and Ramadan, in which deeds are raised to the Lord of the worlds, and he liked his deeds raised while fasting.",
          "Hazrat Aisha farmati hain ke maine aap ko Ramzan ke siwa kabhi poore mahine ke roze rakhte nahin dekha, aur Shaban se ziyada kisi mahine mein roze rakhte nahin dekha. Aap ne Hazrat Usama se farmaya: yeh Rajab aur Ramzan ke darmiyan woh mahina hai jis se log ghaafil rehte hain, is mein aamaal Rabb-ul-Aalameen ki taraf uthaye jaate hain, aur mujhe pasand hai ke mere aamaal roze ki haalat mein uthaye jaein."),
        sources: [h("bukhari", 1969), h("nasai", 2357, "Al-Albani: Hasan; Abu Ghuddah: Hasan")] },
      { id: "sha-precede", type: "established", section: "fasting",
        title: L("Do not fast a day or two before Ramadan", "Ramzan se ek do din pehle roza na rakhein"),
        text: L("The Prophet ﷺ said none should fast a day or two before Ramadan unless it falls on a fast he habitually keeps.", "Nabi ﷺ ne farmaya: tum mein se koi Ramzan se ek ya do din pehle roza na rakhe, siwaye us ke jis ki aadat ka roza us din aa jaye."),
        sources: [h("bukhari", 1914)] },
      { id: "sha-qibla", type: "historical", section: "history",
        title: L("The change of the qiblah (2 AH)", "Qibla ki tabdeeli (2 Hijri)"),
        text: L("After the Hijrah the Prophet ﷺ prayed towards Bayt al-Maqdis for sixteen or seventeen months, then the qiblah was turned to the Ka'bah. Classical sources place this in Sha'ban (some say Rajab) of 2 AH.",
          "Hijrat ke baad Nabi ﷺ ne solah ya satrah mahine Bait ul Maqdis ki taraf rukh kar ke namaz parhi, phir qibla Kaaba ki taraf pher diya gaya. Qadeem maakhaz ise 2 Hijri ke Shaban (kuch ke nazdeek Rajab) mein batate hain."),
        sources: [q(2, 144), h("bukhari", 40), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "sha-mid", type: "scholarlyDifference", section: "differences", day: 15,
        title: L("The night of mid-Sha'ban", "Shab-e-baraat (nisf Shaban ki raat)"),
        text: L("Scholars differ about the narrations on this night. The hadith-api dataset shows, for example: Ibn Majah 1388 (to pray that night and fast the day) graded very weak by al-Albani; Tirmidhi 739 graded weak; Ibn Majah 1390 (Allah forgives all His creation that night except the idolater and the one harbouring enmity) graded Hasan by al-Albani but weak by Shu'ayb al-Arna'ut and Zubair 'Ali Za'i. Some scholars encourage individual worship that night; others say nothing specific is established.",
          "Is raat ki riwayaat ke baare mein ulama mein ikhtilaf hai. Hadith-api dataset mein maslan: Ibn Majah 1388 (raat ko qiyam aur din ko roza) ko Albani ne bohat zaeef kaha; Tirmidhi 739 zaeef hai; Ibn Majah 1390 (Allah us raat mushrik aur keena rakhne wale ke siwa sab ko bakhsh deta hai) ko Albani ne Hasan, magar Shuaib Arnaut aur Zubair Ali Zai ne zaeef kaha. Kuch ulama us raat infiradi ibadat ki targheeb dete hain, aur kuch kehte hain ke koi khaas amal saabit nahin."),
        sources: [h("ibnmajah", 1388, "Al-Albani: Very Daif; Zubair Ali Zai: Daif"), h("tirmidhi", 739, "Al-Albani: Daif; Bashar Awad Maarouf: Daif"), h("ibnmajah", 1390, "Al-Albani: Hasan; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif")] },
      { id: "sha-custom", type: "cultural", section: "culture",
        title: L("Halwa, lights and fireworks", "Halwa, chiraghan aur aatishbazi"),
        text: L("Preparing special sweets, decorating with lights or setting off fireworks on mid-Sha'ban are regional customs with no textual basis; fireworks can also cause harm.", "Nisf Shaban par khaas halwa, chiraghan ya aatishbazi ilaqai riwaj hain jin ki koi nass nahin; aatishbazi nuqsan ka sabab bhi ban sakti hai."),
        sources: [note("Community custom — no specific textual basis", "Maqami riwaj — koi khaas nass (daleel) nahin")] },
    ],
    goals: [
      L("Fast several days of Sha'ban (not the last day or two unless it is your habit).", "Shaban ke kuch roze rakhein (aakhri ek do din nahin, siwaye aadat ke)."),
      L("Make up any missed Ramadan fasts before Ramadan arrives.", "Ramzan aane se pehle pichle Ramzan ke qaza roze poore karein."),
      L("Write your Ramadan plan: Quran, prayer, charity.", "Apna Ramzan plan likhein: Quran, namaz, sadqa."),
    ],
    reflections: [
      { text: L("“A month people neglect.” What would it look like to not neglect it?", "“Woh mahina jis se log ghaafil rehte hain.” Ghaflat na karna kaisa dikhega?") },
      { text: L("Ask Allah to enable you to be grateful and do deeds He is pleased with.", "Allah se shukr aur pasandeeda aamaal ki taufeeq maangein."), dua: { surah: 27, from: 19, to: 19 } },
    ],
    journey: [
      { href: "/fasting", label: L("Log qada and voluntary fasts", "Qaza aur nafli roze darj karein") },
      { href: "/planner", label: L("Ramadan planner", "Ramzan planner") },
      { href: "/khatam", label: L("Plan your Ramadan khatam", "Ramzan khatam ka plan") },
      { href: "/quran/2", label: L("The qiblah verses (2:142–150)", "Qibla ki aayaat (2:142–150)") },
    ],
  },
  {
    n: 9, id: "ramadan", name: "Ramadan", arabic: "رَمَضَان", sacred: false,
    meaning: L("Commonly explained from ramad, “intense heat”.", "Aam taur par ‘ramad’ yani “shadeed garmi” se mana jaata hai."),
    meaningSource: "Arabic lexicons, e.g. Ibn Manzur, Lisan al-'Arab (root r-m-ḍ)",
    summary: L("The month of fasting, in which the Quran was sent down, containing Laylat al-Qadr.", "Rozon ka mahina, jis mein Quran nazil hua, aur jis mein Laylat ul Qadr hai."),
    entries: [
      { id: "ram-fast", type: "established", section: "significance", day: 1, key: true,
        title: L("Fasting is prescribed", "Roze farz kiye gaye"),
        text: L("Allah prescribed fasting so that believers may attain taqwa, and named Ramadan as the month in which the Quran was sent down as guidance. The Prophet ﷺ said that whoever fasts Ramadan out of faith and hoping for reward, his previous sins are forgiven.",
          "Allah ne roze farz kiye taake tum muttaqi bano, aur Ramzan ko woh mahina farmaya jis mein Quran hidayat bana kar utara gaya. Nabi ﷺ ne farmaya: jo imaan aur sawab ki niyyat se Ramzan ke roze rakhe, us ke pichle gunah maaf kar diye jaate hain."),
        sources: [q(2, 183, 185), h("bukhari", 1901)] },
      { id: "ram-gates", type: "established", section: "significance",
        title: L("Gates of heaven opened", "Aasman ke darwaze khol diye jaate hain"),
        text: L("The Prophet ﷺ said that when Ramadan begins the gates of heaven are opened, the gates of Hell are closed and the devils are chained.", "Nabi ﷺ ne farmaya: jab Ramzan shuru hota hai to aasman ke darwaze khol diye jaate hain, jahannam ke darwaze band kar diye jaate hain aur shayateen jakad diye jaate hain."),
        sources: [h("bukhari", 1899)] },
      { id: "ram-qadr", type: "established", section: "days", day: 21, toDay: 30, key: true,
        title: L("The last ten nights and Laylat al-Qadr", "Aakhri ashra aur Laylat ul Qadr"),
        text: L("Laylat al-Qadr is better than a thousand months (Surah al-Qadr). The Prophet ﷺ said to seek it in the odd nights of the last ten; in those ten he strove hardest, prayed through the night, woke his family and kept i'tikaf. Its exact night is not known.",
          "Laylat ul Qadr hazaar mahinon se behtar hai (Surah al-Qadr). Nabi ﷺ ne farmaya ke ise aakhri ashre ki taaq raaton mein talaash karo; in das dinon mein aap sab se ziyada mehnat karte, raat bhar ibadat karte, ghar walon ko jagaate aur aitkaaf karte. Is ki sahi raat maloom nahin."),
        sources: [q(97, 1, 5), q(44, 3), h("bukhari", 2017), h("bukhari", 2024), h("bukhari", 2026)] },
      { id: "ram-fitr", type: "established", section: "days",
        title: L("Zakat al-Fitr before the Eid prayer", "Eid ki namaz se pehle sadqa-e-fitr"),
        text: L("The Prophet ﷺ enjoined Zakat al-Fitr — a sa' of dates or barley — on every Muslim, young or old, and ordered it paid before people go out to the Eid prayer.", "Nabi ﷺ ne har Musalman, chhote bare par sadqa-e-fitr — khajoor ya jau ka ek saa — muqarrar kiya, aur hukm diya ke Eid ki namaz ke liye nikalne se pehle ada kiya jaye."),
        sources: [h("bukhari", 1503)] },
      { id: "ram-badr", type: "historical", section: "history", day: 17,
        title: L("The Battle of Badr (2 AH)", "Ghazwa-e-Badr (2 Hijri)"),
        text: L("Allah reminds the believers that He helped them at Badr when they were few, calling it the day the two armies met. The battle is commonly reported on 17 Ramadan, 2 AH.", "Allah mominon ko yaad dilata hai ke Badr mein jab woh thore thay to Us ne madad ki, aur ise woh din kaha jab do lashkar aamne saamne hue. Yeh jang aam riwayat ke mutabiq 17 Ramzan 2 Hijri ko hui."),
        sources: [q(3, 123), q(8, 41), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "ram-fath", type: "historical", section: "history",
        title: L("The conquest of Makkah (8 AH)", "Fatah-e-Makkah (8 Hijri)"),
        text: L("Ibn 'Abbas reports that the Prophet ﷺ set out for the conquest of Makkah in Ramadan; he fasted until al-Kadid and then broke his fast for the rest of the journey. The year 8 AH is as commonly reported.", "Ibn Abbas batate hain ke Nabi ﷺ Fatah-e-Makkah ke liye Ramzan mein nikle; Kadeed tak roza rakha phir baqi safar mein roza chhor diya. Saal 8 Hijri aam riwayat ke mutabiq hai."),
        sources: [h("bukhari", 4275), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "ram-custom", type: "cultural", section: "culture",
        title: L("Iftar gatherings and Chand Raat", "Iftar ki daawatein aur Chaand Raat"),
        text: L("Shared iftars, special Ramadan foods and the bustle of Chand Raat before Eid are cherished community customs. Feeding a fasting person is good, but particular dishes or customs are culture, not worship.", "Mil kar iftar, Ramzan ke khaas pakwan aur Eid se pehle Chaand Raat ki raunaq pyaare maqami riwaj hain. Rozedar ko khana khilana achha amal hai, magar makhsoos khane ya rasmein saqafat hain, ibadat nahin."),
        sources: [note("Community custom — no specific textual basis for the particular customs", "Maqami riwaj — makhsoos rasmon ki koi khaas nass nahin")] },
    ],
    goals: [
      L("Complete one reading of the Quran, or a portion you can keep up daily.", "Quran ka ek khatam, ya rozana nibhaya ja sakne wala hissa mukammal karein."),
      L("Pray in the night in the last ten, seeking Laylat al-Qadr.", "Aakhri ashre mein Laylat ul Qadr ki talaash mein raat ki ibadat karein."),
      L("Pay Zakat al-Fitr before the Eid prayer.", "Eid ki namaz se pehle sadqa-e-fitr ada karein."),
    ],
    reflections: [
      { text: L("Fasting is for taqwa (2:183). What does taqwa look like in your day?", "Roza taqwa ke liye hai (2:183). Aap ke din mein taqwa kaisa dikhta hai?") },
      { text: L("In the last ten nights, ask Allah for good in both worlds.", "Aakhri ashre ki raaton mein Allah se dono jahan ki bhalai maangein."), dua: { surah: 2, from: 201, to: 201 } },
    ],
    journey: [
      { href: "/quran/97", label: L("Surah al-Qadr", "Surah al-Qadr") },
      { href: "/calendar", label: L("Ramadan timetable", "Ramzan timetable") },
      { href: "/khatam", label: L("Khatam tracker", "Khatam tracker") },
      { href: "/zakat", label: L("Zakat calculator", "Zakat calculator") },
    ],
  },
  {
    n: 10, id: "shawwal", name: "Shawwal", arabic: "شَوَّال", sacred: false,
    meaningNote: SOURCES_VARY,
    summary: L("Opens with Eid al-Fitr; following Ramadan with six fasts of Shawwal is a Sunnah.", "Eid ul Fitr se shuru hota hai; Ramzan ke baad Shawwal ke chhe roze Sunnat hain."),
    entries: [
      { id: "shw-eid", type: "established", section: "days", day: 1, key: true,
        title: L("Eid al-Fitr (1st)", "Eid ul Fitr (1 Shawwal)"),
        text: L("When the Prophet ﷺ came to Madinah the people had two days of play; he said Allah had given them something better: the day of sacrifice and the day of breaking the fast. Fasting on the day of Eid is forbidden.",
          "Jab Nabi ﷺ Madina tashreef laaye to logon ke khel kood ke do din thay; aap ne farmaya ke Allah ne tumhein un se behtar din diye hain: qurbani ka din aur fitr ka din. Eid ke din roza rakhna mana hai."),
        sources: [h("abudawud", 1134, "Al-Albani: Sahih; Shuaib Al Arnaut: Sahih"), h("bukhari", 1990)] },
      { id: "shw-six", type: "established", section: "fasting", key: true,
        title: L("Six fasts of Shawwal", "Shawwal ke chhe roze"),
        text: L("The Prophet ﷺ said: whoever fasts Ramadan and follows it with six of Shawwal, it is as if he fasted perpetually. (Not on the day of Eid.)", "Nabi ﷺ ne farmaya: jis ne Ramzan ke roze rakhe phir Shawwal ke chhe roze rakhe, goya us ne hamesha roza rakha. (Eid ke din nahin.)"),
        sources: [h("muslim", 2758)] },
      { id: "shw-marriage", type: "established", section: "significance",
        title: L("Marriage in Shawwal", "Shawwal mein nikah"),
        text: L("'A'ishah said the Prophet ﷺ married her in Shawwal and she joined his household in Shawwal, and she liked the women of her family to marry in Shawwal — a reminder that no month is unlucky for marriage.",
          "Hazrat Aisha farmati hain ke Nabi ﷺ ne un se Shawwal mein nikah kiya aur Shawwal hi mein rukhsati hui, aur unhein pasand tha ke un ke khandan ki auraton ki shaadi Shawwal mein ho — yaad dihani ke koi mahina shaadi ke liye manhoos nahin."),
        sources: [h("muslim", 3483)] },
      { id: "shw-uhud", type: "historical", section: "history",
        title: L("The Battle of Uhud (3 AH)", "Ghazwa-e-Uhud (3 Hijri)"),
        text: L("The Quran recalls the Prophet ﷺ leaving his household at dawn to station the believers for battle — a passage commentators link to Uhud. It is commonly reported in Shawwal, 3 AH.", "Quran yaad dilata hai ke Nabi ﷺ subah ghar se nikle aur mominon ko jang ke morchon par bithaya — mufassireen is ko Uhud se jodte hain. Aam riwayat ke mutabiq yeh Shawwal 3 Hijri mein hua."),
        sources: [q(3, 121, 122), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "shw-custom", type: "cultural", section: "culture",
        title: L("Eidi, sweets and family visits", "Eidi, sewaiyan aur rishtedaron se milna"),
        text: L("Giving children Eidi, preparing sweets such as sheer khurma and visiting relatives are beloved customs. Joining family ties is good; the specific customs are culture.", "Bachon ko Eidi dena, sheer khurma jaise meethe banana aur rishtedaron se milna pyaare riwaj hain. Sila rehmi achha amal hai; makhsoos rasmein saqafat hain."),
        sources: [note("Community custom — no specific textual basis for the particular customs", "Maqami riwaj — makhsoos rasmon ki koi khaas nass nahin")] },
    ],
    goals: [
      L("Fast six days of Shawwal (after Eid).", "Shawwal ke chhe roze rakhein (Eid ke baad)."),
      L("Keep one Ramadan habit going — e.g. a nightly two rak'ahs.", "Ramzan ki ek aadat jaari rakhein — maslan raat ko do rakat."),
      L("Visit or call a relative you have not spoken to in a while.", "Kisi aise rishtedar se milein ya phone karein jin se arse se baat nahin hui."),
    ],
    reflections: [
      { text: L("What did Ramadan teach you that you do not want to lose?", "Ramzan ne aap ko kya sikhaya jo aap khona nahin chahte?") },
      { text: L("Ask Allah not to let your heart deviate after guidance.", "Allah se dua karein ke hidayat ke baad dil tedha na ho."), dua: { surah: 3, from: 8, to: 8 } },
    ],
    journey: [
      { href: "/fasting", label: L("Track six fasts of Shawwal", "Shawwal ke chhe roze track karein") },
      { href: "/adhkar", label: L("Keep up daily adhkar", "Rozana azkaar jaari rakhein") },
      { href: "/quran/3", label: L("Uhud in Surah Al 'Imran", "Surah Aal-e-Imran mein Uhud") },
    ],
  },
  {
    n: 11, id: "dhul-qadah", name: "Dhu al-Qa'dah", arabic: "ذُو القَعْدَة", sacred: true,
    meaning: L("“The month of sitting” — commonly explained as the month Arabs stayed back from fighting and travel.", "“Baithne ka mahina” — aam taur par is ka matlab bataya jaata hai ke Arab is mein jang aur safar se ruk jaate thay."),
    meaningSource: "Arabic qa'ada = to sit; commonly explained in Arabic lexicons",
    summary: L("A sacred month in the months of Hajj; three of the Prophet's ﷺ 'umrahs were in Dhu al-Qa'dah.", "Hajj ke mahinon mein hurmat wala mahina; Nabi ﷺ ke teen umre Zul Qadah mein hue."),
    entries: [
      { id: "dq-sacred", type: "established", section: "significance", key: true,
        title: L("A sacred month", "Hurmat wala mahina"),
        text: L("Dhu al-Qa'dah is the first of the three consecutive sacred months.", "Zul Qadah lagataar teen hurmat wale mahinon mein pehla hai."),
        sources: [q(9, 36), h("bukhari", 4662)] },
      { id: "dq-umrah", type: "established", section: "significance",
        title: L("The 'umrahs of the Prophet ﷺ", "Nabi ﷺ ke umre"),
        text: L("The Prophet ﷺ performed four 'umrahs, all in Dhu al-Qa'dah except the one combined with his Hajj.", "Nabi ﷺ ne chaar umre kiye, sab Zul Qadah mein siwaye us ke jo Hajj ke saath tha."),
        sources: [h("bukhari", 1780)] },
      { id: "dq-hajjmonths", type: "scholarlyDifference", section: "differences",
        title: L("“The known months” of Hajj", "Hajj ke “maloom mahine”"),
        text: L("The Quran says Hajj is in known months. Scholars explain these as Shawwal, Dhu al-Qa'dah and the first part (or all) of Dhu al-Hijjah — they differ on the end point.", "Quran kehta hai ke Hajj maloom mahinon mein hai. Ulama inhein Shawwal, Zul Qadah aur Zul Hijjah ka ibtidai hissa (ya poora) batate hain — aakhri hadd mein ikhtilaf hai."),
        sources: [q(2, 197), note("Tafsir works, e.g. Ibn Kathir on 2:197, record the views", "Tafseer ki kutub, maslan Ibn Kaseer (2:197), aqwaal naql karti hain")] },
      { id: "dq-hudaybiyah", type: "historical", section: "history",
        title: L("Hudaybiyah (6 AH)", "Sulah-e-Hudaibiya (6 Hijri)"),
        text: L("The 'umrah of Hudaybiyah, when the Quraysh stopped the Muslims, was in Dhu al-Qa'dah; the treaty followed, and Surah al-Fath speaks of a clear victory and the pledge under the tree. The year 6 AH is as commonly reported.",
          "Hudaibiya ka umra, jab Quraish ne Musalmanon ko rok diya, Zul Qadah mein tha; phir sulah hui, aur Surah al-Fath khuli fatah aur darakht ke neeche bai'at ka zikr karti hai. Saal 6 Hijri aam riwayat ke mutabiq hai."),
        sources: [h("bukhari", 1778), q(48, 1), q(48, 18), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
    ],
    goals: [
      L("Learn the steps of Hajj and 'Umrah, even if you are not going this year.", "Hajj aur Umre ke manasik seekhein, chahe is saal na ja rahe hon."),
      L("Prepare for the first ten days of Dhu al-Hijjah: plan fasts and charity.", "Zul Hijjah ke pehle das dinon ki tayyari: roze aur sadqa plan karein."),
      L("Read Surah al-Fath.", "Surah al-Fath parhein."),
    ],
    reflections: [
      { text: L("At Hudaybiyah what looked like a setback became a victory. Where might that be true in your life?", "Hudaibiya mein jo nuqsan lag raha tha woh fatah bana. Aap ki zindagi mein kahan aisa ho sakta hai?") },
      { text: L("Ask Allah to put trust in Him at the centre of your plans.", "Allah se dua karein ke Us par bharosa aap ke mansoobon ka markaz ho."), dua: { surah: 60, from: 4, to: 5 } },
    ],
    journey: [
      { href: "/quran/48", label: L("Surah al-Fath", "Surah al-Fath") },
      { href: "/stories/ibrahim", label: L("Story of Ibrahim and the Ka'bah", "Hazrat Ibrahim aur Kaaba ka qissa") },
      { href: "/planner", label: L("Plan the ten days", "Das dinon ka plan") },
    ],
  },
  {
    n: 12, id: "dhul-hijjah", name: "Dhu al-Hijjah", arabic: "ذُو الحِجَّة", sacred: true,
    meaning: L("“The month of the Hajj (pilgrimage)”.", "“Hajj wala mahina”."),
    meaningSource: "Arabic hajj = pilgrimage",
    summary: L("A sacred month of Hajj, the Day of 'Arafah and Eid al-Adha; its first ten days are the best days for good deeds.", "Hajj, Youm-e-Arafah aur Eid ul Azha ka hurmat wala mahina; is ke pehle das din nek aamaal ke liye sab se behtar din hain."),
    entries: [
      { id: "dh-ten", type: "established", section: "days", day: 1, toDay: 10, key: true,
        title: L("The first ten days", "Pehle das din"),
        text: L("The Prophet ﷺ said no good deeds done on other days are superior to those done on these days — not even jihad, except one who goes out with his life and wealth and returns with nothing.",
          "Nabi ﷺ ne farmaya: kisi aur din ke nek aamaal in dinon ke aamaal se afzal nahin — jihad bhi nahin, siwaye us ke jo apni jaan aur maal le kar nikle aur kuch wapas na laaye."),
        sources: [h("bukhari", 969)] },
      { id: "dh-hair", type: "established", section: "days",
        title: L("For those offering a sacrifice", "Qurbani karne walon ke liye"),
        text: L("The Prophet ﷺ said that whoever intends to sacrifice should not cut his hair or nails once Dhu al-Hijjah begins (until the sacrifice). Scholars differ whether this is obligatory or recommended.", "Nabi ﷺ ne farmaya: jo qurbani ka irada rakhta ho woh Zul Hijjah shuru hone ke baad (qurbani tak) baal aur nakhun na kaate. Ulama mein ikhtilaf hai ke yeh wajib hai ya mustahab."),
        sources: [h("muslim", 5119)] },
      { id: "dh-arafah", type: "established", section: "days", day: 9, key: true,
        title: L("The Day of 'Arafah (9th)", "Youm-e-Arafah (9 Zul Hijjah)"),
        text: L("The Prophet ﷺ said fasting on the Day of 'Arafah expiates the sins of the preceding and the coming year, and that there is no day on which Allah frees more servants from the Fire. (Pilgrims at 'Arafah do not fast — he himself drank there.)",
          "Nabi ﷺ ne farmaya ke Youm-e-Arafah ka roza pichle aur agle saal ke gunahon ka kaffara hai, aur koi din aisa nahin jis mein Allah Arafah se ziyada bandon ko aag se azaad karta ho. (Arafat mein hujjaj roza nahin rakhte — aap ne khud wahan doodh piya.)"),
        sources: [h("muslim", 2747), h("muslim", 3288), h("muslim", 2635)] },
      { id: "dh-adha", type: "established", section: "days", day: 10, key: true,
        title: L("Eid al-Adha and the sacrifice (10th)", "Eid ul Azha aur qurbani (10 Zul Hijjah)"),
        text: L("Allah commands: pray to your Lord and sacrifice. Neither the meat nor the blood reaches Allah, but your taqwa does. Fasting on the day of Eid is forbidden.", "Allah farmata hai: apne Rabb ke liye namaz parho aur qurbani karo. Allah tak na gosht pahunchta hai na khoon, balke tumhara taqwa pahunchta hai. Eid ke din roza mana hai."),
        sources: [q(108, 1, 3), q(22, 36, 37), h("bukhari", 1990), h("abudawud", 1134, "Al-Albani: Sahih; Shuaib Al Arnaut: Sahih")] },
      { id: "dh-tashriq", type: "established", section: "days", day: 11, toDay: 13,
        title: L("The days of tashriq (11th–13th)", "Ayyam-e-tashreeq (11–13 Zul Hijjah)"),
        text: L("Allah says: remember Allah during the appointed days. The Prophet ﷺ said the days of tashriq are days of eating and drinking — so they are not days of fasting.", "Allah farmata hai: ginti ke dinon mein Allah ko yaad karo. Nabi ﷺ ne farmaya: ayyam-e-tashreeq khane peene ke din hain — is liye in mein roza nahin."),
        sources: [q(2, 203), h("muslim", 2677)] },
      { id: "dh-hajj", type: "established", section: "significance",
        title: L("The Hajj", "Hajj"),
        text: L("Hajj to the House is a duty owed to Allah by everyone able to make the journey; Ibrahim was commanded to proclaim it to mankind.", "Bait-ullah ka Hajj har us shakhs par Allah ka haq hai jo wahan tak pahunchne ki istitaat rakhta ho; Hazrat Ibrahim ko logon mein is ka elaan karne ka hukm diya gaya."),
        sources: [q(3, 97), q(22, 27, 28), q(2, 196)] },
      { id: "dh-perfected", type: "historical", section: "history",
        title: L("The Farewell Hajj (10 AH)", "Hajjat-ul-Wida (10 Hijri)"),
        text: L("'Umar said the verse “This day I have perfected your religion for you” was revealed while the Prophet ﷺ stood at 'Arafah on a Friday. This was during his only Hajj, commonly dated 10 AH.", "Hazrat Umar ne farmaya ke aayat “aaj maine tumhare liye tumhara deen mukammal kar diya” Juma ke din nazil hui jab Nabi ﷺ Arafah mein khade thay. Yeh aap ka wahid Hajj tha, jo aam taur par 10 Hijri ka bataya jaata hai."),
        sources: [q(5, 3), h("bukhari", 45), DATES_VARY("Ibn Hisham, al-Sirah al-Nabawiyyah", "Ibn Hisham, al-Seerat un Nabawiyyah")] },
      { id: "dh-ten-nights", type: "scholarlyDifference", section: "differences",
        title: L("“By the ten nights” (89:2)", "“Qasam hai das raaton ki” (89:2)"),
        text: L("Many commentators, citing Ibn 'Abbas, understand the ten nights in Surah al-Fajr as the first ten of Dhu al-Hijjah; other views are also recorded.", "Bohat se mufassireen, Ibn Abbas ke hawale se, Surah al-Fajr ki das raaton se Zul Hijjah ke pehle das din muraad lete hain; doosre aqwaal bhi manqool hain."),
        sources: [q(89, 1, 2), note("Ibn Kathir, Tafsir on 89:1–2 (records the views)", "Ibn Kaseer, Tafseer 89:1–2 (aqwaal naql karte hain)")] },
    ],
    goals: [
      L("Fast the Day of 'Arafah (if not on Hajj), and other days of the first nine.", "Youm-e-Arafah ka roza rakhein (agar Hajj par nahin), aur pehle nau dinon ke doosre roze bhi."),
      L("Increase dhikr in the first ten days.", "Pehle das dinon mein zikr barhaein."),
      L("Arrange your sacrifice and share the meat with those in need.", "Qurbani ka intezam karein aur gosht zaroorat mandon mein baantein."),
    ],
    reflections: [
      { text: L("“It is your taqwa that reaches Him.” What is the intention behind what you give?", "“Us tak tumhara taqwa pahunchta hai.” Aap jo dete hain us ke peeche niyyat kya hai?") },
      { text: L("Ask Allah, as Ibrahim did, to make you and your children steadfast in prayer.", "Hazrat Ibrahim ki tarah Allah se dua karein ke aap ko aur aap ki aulad ko namaz par qaim rakhe."), dua: { surah: 14, from: 40, to: 41 } },
    ],
    journey: [
      { href: "/stories/ibrahim", label: L("Story of Ibrahim", "Hazrat Ibrahim ka qissa") },
      { href: "/quran/22", label: L("Surah al-Hajj", "Surah al-Hajj") },
      { href: "/adhkar", label: L("Dhikr for the ten days", "Das dinon ke azkaar") },
      { href: "/charity", label: L("Sacrifice & charity", "Qurbani aur sadqa") },
    ],
  },
];

// ───────────────────────────────────────────── Helpers ─────────────────────────────────────────────
export const monthByNumber = (n: number): HijriMonth => MONTHS[Math.min(12, Math.max(1, Math.round(n))) - 1];

/** Calendar events of a month (entries with a `day`), for grids and upcoming lists. */
export interface CalendarEvent { id: string; month: number; day: number; toDay?: number; type: EntryType; title: Localized<string> }
export const CALENDAR_EVENTS: CalendarEvent[] = MONTHS.flatMap((m) =>
  m.entries.filter((e) => e.day).map((e) => ({ id: e.id, month: m.n, day: e.day!, ...(e.toDay ? { toDay: e.toDay } : {}), type: e.type, title: e.title })));

/** Events falling on Hijri `day` of `month` (month length clamps ranges). */
export function eventsOn(month: number, day: number): CalendarEvent[] {
  return CALENDAR_EVENTS.filter((e) => e.month === month && day >= e.day && day <= (e.toDay ?? e.day));
}

/** "Sahih al-Bukhari 1969", "Quran 9:36", "Sunan al-Nasa'i 2357 · Al-Albani: Hasan" … */
export function sourceLabel(s: Source, lang: Lang): string {
  if (s.kind === "quran") return `Quran ${s.surah}:${s.from}${s.to > s.from ? `–${s.to}` : ""}`;
  if (s.kind === "hadith") return `${COLLECTION_NAMES[s.collection]} ${s.number}${s.grade ? ` · ${s.grade}` : ""}`;
  return s.ref[lang] ?? s.ref.en;
}

// ─────────────────────────────────────────────── Quiz ───────────────────────────────────────────────
export interface MonthQuizQ extends QuizQ { /** 1..12, or 0 for general calendar questions */ month: number }

const Q = (id: string, month: number, en: string, ur: string, opts: [string, string][], answer: number, exEn: string, exUr: string, source: string): MonthQuizQ => ({
  id, month, q: L(en, ur), options: { en: opts.map((o) => o[0]), "ur-Latn": opts.map((o) => o[1]) }, answer, explanation: L(exEn, exUr), source,
});

export const MONTH_QUIZ: MonthQuizQ[] = [
  Q("cal-12", 0, "How many months are in the Islamic year?", "Islami saal mein kitne mahine hain?",
    [["10", "10"], ["12", "12"], ["13", "13"], ["11", "11"]], 1,
    "Allah says the number of months with Him is twelve, four of them sacred.", "Allah farmata hai ke Us ke nazdeek mahinon ki ginti baara hai, jin mein chaar hurmat wale hain.", "Quran 9:36"),
  Q("cal-length", 0, "How long is a Hijri month?", "Hijri mahina kitne din ka hota hai?",
    [["Always 30 days", "Hamesha 30 din"], ["29 or 30 days", "29 ya 30 din"], ["28 to 31 days", "28 se 31 din"], ["Always 29 days", "Hamesha 29 din"]], 1,
    "The Prophet ﷺ said the month is sometimes 29 and sometimes 30 days.", "Nabi ﷺ ne farmaya ke mahina kabhi 29 aur kabhi 30 din ka hota hai.", "Sahih al-Bukhari 1913"),
  Q("cal-sighting", 0, "If the crescent of Shawwal cannot be seen because of clouds, what did the Prophet ﷺ instruct?", "Agar badal ki wajah se Shawwal ka chaand nazar na aaye to Nabi ﷺ ne kya hukm diya?",
    [["Complete thirty days", "Tees din poore karo"], ["End the fast anyway", "Phir bhi roza khatam karo"], ["Fast two extra days", "Do din ziyada roza rakho"], ["Follow the nearest city only", "Sirf qareebi shehar ki pairwi karo"]], 0,
    "He said: start and end fasting on seeing the crescent; if it is hidden, complete the count of thirty.", "Aap ne farmaya: chaand dekh kar roza shuru aur khatam karo; agar chhupa rahe to tees ki ginti poori karo.", "Sahih al-Bukhari 1909"),
  Q("cal-regions", 0, "In the report of Kuraib, Syria and Madinah began Ramadan on…", "Kuraib ki riwayat mein Shaam aur Madina ne Ramzan shuru kiya…",
    [["the same night", "ek hi raat"], ["different nights", "mukhtalif raaton mein"], ["a week apart", "ek hafte ke farq se"], ["by calculation only", "sirf hisaab se"]], 1,
    "They saw the new moon on Friday night in Syria; Ibn 'Abbas said they saw it on Saturday night in Madinah — so local dates can differ.", "Shaam mein Jumay ki raat chaand dekha gaya; Ibn Abbas ne farmaya ke Madina mein Hafte ki raat dekha — yani maqami tareekhein mukhtalif ho sakti hain.", "Sahih Muslim 2528 (hadith-api numbering)"),
  Q("cal-bid", 0, "Which days are the 'white days' (ayyam al-bid) for fasting?", "Ayyam-e-beez ke roze kin tareekhon mein hain?",
    [["1st, 2nd, 3rd", "1, 2, 3"], ["13th, 14th, 15th", "13, 14, 15"], ["27th, 28th, 29th", "27, 28, 29"], ["10th, 20th, 30th", "10, 20, 30"]], 1,
    "The Prophet ﷺ told Abu Dharr to fast the 13th, 14th and 15th.", "Nabi ﷺ ne Hazrat Abu Dharr se 13, 14 aur 15 ka roza rakhne ko farmaya.", "Jami' al-Tirmidhi 761 (Al-Albani: Hasan Sahih)"),
  Q("muh-start", 1, "From which event did the Companions date the Muslim calendar?", "Sahaba ne Islami calendar ki ibtida kis waqie se ki?",
    [["The Prophet's ﷺ birth", "Nabi ﷺ ki wiladat"], ["The first revelation", "Pehli wahi"], ["His arrival in Madinah", "Aap ka Madina aana"], ["The conquest of Makkah", "Fatah-e-Makkah"]], 2,
    "Sahl ibn Sa'd reports they took the day of his arrival in Madinah, not his call or his death.", "Sahl bin Saad batate hain ke unhon ne Madina aamad ka din liya, nabuwwat ya wisaal ka nahin.", "Sahih al-Bukhari 3934"),
  Q("muh-best", 1, "Which fasting did the Prophet ﷺ call the most excellent after Ramadan?", "Nabi ﷺ ne Ramzan ke baad sab se afzal roza kaunsa farmaya?",
    [["Fasting in Muharram", "Muharram ke roze"], ["Fasting in Rajab", "Rajab ke roze"], ["Fasting in Safar", "Safar ke roze"], ["Fasting on Fridays", "Juma ke roze"]], 0,
    "He said the best fast after Ramadan is in Allah's month, al-Muharram.", "Aap ne farmaya: Ramzan ke baad sab se afzal roza Allah ke mahine Muharram ka hai.", "Sahih Muslim 2755 (hadith-api numbering)"),
  Q("muh-ashura-why", 1, "Why were the Jews of Madinah fasting on 'Ashura?", "Madina ke Yahood Ashura ka roza kyun rakhte thay?",
    [["Allah saved Musa and the Children of Israel", "Allah ne Musa aur Bani Israel ko nijaat di"], ["It was Nuh's ark landing", "Kashti-e-Nuh ke theharne ki wajah se"], ["A harvest festival", "Fasal ka tehwaar"], ["The birth of Musa", "Hazrat Musa ki paidaish"]], 0,
    "They said it was the day Allah rescued the Children of Israel from their enemy, so Musa fasted it.", "Unhon ne kaha ke is din Allah ne Bani Israel ko dushman se bachaya, is liye Musa ne roza rakha.", "Sahih al-Bukhari 2004"),
  Q("muh-ninth", 1, "Which extra day did the Prophet ﷺ intend to fast with 'Ashura?", "Nabi ﷺ ne Ashura ke saath kaunse din ka roza rakhne ka irada farmaya?",
    [["The 1st", "1 tareekh"], ["The 9th", "9 tareekh"], ["The 15th", "15 tareekh"], ["The 20th", "20 tareekh"]], 1,
    "He said: if I live till next year I will fast the 9th.", "Aap ne farmaya: agar agle saal zinda raha to 9 tareekh ka roza rakhunga.", "Sahih Muslim 2667 (hadith-api numbering)"),
  Q("saf-omen", 2, "What did the Prophet ﷺ say about Safar being unlucky?", "Safar ke manhoos hone ke baare mein Nabi ﷺ ne kya farmaya?",
    [["Avoid weddings in it", "Is mein shaadi na karo"], ["There is no Safar (no such omen)", "Koi Safar (nahusat) nahin"], ["Fast its first 13 days", "Is ke pehle 13 din roza rakho"], ["Give charity to remove its harm", "Is ka nuqsan door karne ke liye sadqa do"]], 1,
    "He said there is no 'adwa, no tiyara, no hama and no Safar.", "Aap ne farmaya: koi bimari khud nahin lagti, koi badshuguni nahin, koi hama nahin, aur koi Safar nahin.", "Sahih al-Bukhari 5757"),
  Q("saf-nasi", 2, "What does Quran 9:37 condemn?", "Quran 9:37 kis cheez ki mazammat karta hai?",
    [["Postponing (shifting) the sacred months", "Hurmat wale mahinon ko aage peeche karna"], ["Travelling in Safar", "Safar mein safar karna"], ["Fasting in winter", "Sardi mein roza"], ["Counting by the sun", "Suraj se ginti"]], 0,
    "The verse calls postponing the sacred months an increase in disbelief.", "Aayat hurmat wale mahinon ko aage peeche karne ko kufr mein izafa kehti hai.", "Quran 9:37"),
  Q("rab1-monday", 3, "What did the Prophet ﷺ say about fasting on Monday?", "Peer ke roze ke baare mein Nabi ﷺ ne kya farmaya?",
    [["It is the day he was born and received revelation", "Is din aap ki wiladat hui aur wahi aayi"], ["It is disliked", "Yeh makrooh hai"], ["Only in Ramadan", "Sirf Ramzan mein"], ["It is the day of Badr", "Yeh Badr ka din hai"]], 0,
    "He said it was the day he was born and the day revelation came to him.", "Aap ne farmaya: is din meri wiladat hui aur isi din mujh par wahi utri.", "Sahih Muslim 2747 (hadith-api numbering)"),
  Q("rab1-cave", 3, "Which verse mentions the Prophet ﷺ and his companion in the cave during the Hijrah?", "Kaunsi aayat Hijrat ke dauran ghaar mein Nabi ﷺ aur un ke saathi ka zikr karti hai?",
    [["Quran 2:255", "Quran 2:255"], ["Quran 9:40", "Quran 9:40"], ["Quran 97:1", "Quran 97:1"], ["Quran 17:1", "Quran 17:1"]], 1,
    "Quran 9:40 describes “the second of two, when they were in the cave”.", "Quran 9:40 “do mein se doosre, jab woh dono ghaar mein thay” ka zikr karti hai.", "Quran 9:40"),
  Q("rab2-none", 4, "Is a specific fast or prayer established for Rabi' al-Thani?", "Kya Rabi us Saani ke liye koi khaas roza ya namaz saabit hai?",
    [["Yes, on the 11th", "Haan, 11 tareekh ko"], ["Yes, the whole month", "Haan, poora mahina"], ["No — the year-round Sunnah fasts apply", "Nahin — saal bhar ki Sunnat roze hi hain"], ["Yes, on the first Friday", "Haan, pehle Juma ko"]], 2,
    "No authentic text specifies one; the general Sunnahs such as the white days and Mondays/Thursdays apply in every month.", "Koi sahih nass makhsoos amal nahin batati; ayyam-e-beez aur Peer/Jumeraat jaisi aam Sunnatein har mahine hain.", "Jami' al-Tirmidhi 761; Jami' al-Tirmidhi 747"),
  Q("jum1-mutah", 5, "Whom did the Prophet ﷺ appoint as first commander at Mu'tah?", "Mu'tah mein Nabi ﷺ ne pehla sipah salar kise banaya?",
    [["Khalid ibn al-Walid", "Khalid bin Waleed"], ["Zayd ibn Harithah", "Zaid bin Harisa"], ["Abu 'Ubaydah", "Abu Ubaidah"], ["'Ali ibn Abi Talib", "Ali bin Abi Talib"]], 1,
    "He appointed Zayd ibn Harithah, then Ja'far, then 'Abdullah ibn Rawahah.", "Aap ne Zaid bin Harisa ko, phir Jafar ko, phir Abdullah bin Rawaha ko muqarrar kiya.", "Sahih al-Bukhari 4261"),
  Q("jum2-between", 6, "In the hadith, Rajab is described as coming between which months?", "Hadith mein Rajab ko kin mahinon ke darmiyan bataya gaya?",
    [["Jumada al-Thaniyah and Sha'ban", "Jumada as-Saaniyah aur Shaban"], ["Sha'ban and Ramadan", "Shaban aur Ramzan"], ["Muharram and Safar", "Muharram aur Safar"], ["Shawwal and Dhu al-Qa'dah", "Shawwal aur Zul Qadah"]], 0,
    "“Rajab of Mudar, which comes between Jumada al-Thaniyah and Sha'ban.”", "“Mudar ka Rajab, jo Jumada as-Saaniyah aur Shaban ke darmiyan hai.”", "Sahih al-Bukhari 3197"),
  Q("raj-sacred", 7, "Which of these is one of the four sacred months?", "In mein se kaunsa chaar hurmat wale mahinon mein se hai?",
    [["Ramadan", "Ramzan"], ["Sha'ban", "Shaban"], ["Rajab", "Rajab"], ["Safar", "Safar"]], 2,
    "The sacred months are Dhu al-Qa'dah, Dhu al-Hijjah, Muharram and Rajab.", "Hurmat wale mahine Zul Qadah, Zul Hijjah, Muharram aur Rajab hain.", "Sahih al-Bukhari 4662"),
  Q("raj-isra", 7, "The Night Journey (al-Isra') is mentioned at the start of which surah?", "Isra (raat ka safar) kis surah ke shuru mein mazkoor hai?",
    [["Surah al-Kahf", "Surah al-Kahf"], ["Surah al-Isra'", "Surah Bani Israel"], ["Surah Yasin", "Surah Yaseen"], ["Surah al-Mulk", "Surah al-Mulk"]], 1,
    "Quran 17:1 mentions the journey by night from al-Masjid al-Haram to al-Masjid al-Aqsa. Its date is not established.", "Quran 17:1 Masjid-e-Haram se Masjid-e-Aqsa tak raat ke safar ka zikr karti hai. Is ki tareekh saabit nahin.", "Quran 17:1"),
  Q("sha-most", 8, "After Ramadan, in which month did the Prophet ﷺ fast the most?", "Ramzan ke baad Nabi ﷺ kis mahine mein sab se ziyada roze rakhte thay?",
    [["Muharram", "Muharram"], ["Sha'ban", "Shaban"], ["Shawwal", "Shawwal"], ["Rajab", "Rajab"]], 1,
    "'A'ishah said she did not see him fast more in any month than in Sha'ban.", "Hazrat Aisha ne farmaya ke maine aap ko Shaban se ziyada kisi mahine roze rakhte nahin dekha.", "Sahih al-Bukhari 1969"),
  Q("sha-why", 8, "Why did the Prophet ﷺ like to fast in Sha'ban, as he told Usamah?", "Nabi ﷺ ne Hazrat Usama ko Shaban mein roze ki kya wajah batayi?",
    [["Deeds are raised to Allah in it", "Is mein aamaal Allah ki taraf uthaye jaate hain"], ["It is a sacred month", "Yeh hurmat wala mahina hai"], ["The Quran was revealed in it", "Is mein Quran nazil hua"], ["It is the month of Hajj", "Yeh Hajj ka mahina hai"]], 0,
    "He said it is a month people neglect, in which deeds are raised to the Lord of the worlds.", "Aap ne farmaya: yeh woh mahina hai jis se log ghaafil hain, is mein aamaal Rabb-ul-Aalameen ki taraf uthte hain.", "Sunan al-Nasa'i 2357 (Al-Albani: Hasan)"),
  Q("sha-qibla", 8, "For how long did the Prophet ﷺ pray towards Bayt al-Maqdis after reaching Madinah?", "Madina pahunchne ke baad Nabi ﷺ ne kitni muddat Bait ul Maqdis ki taraf namaz parhi?",
    [["3 months", "3 mahine"], ["16 or 17 months", "16 ya 17 mahine"], ["5 years", "5 saal"], ["40 days", "40 din"]], 1,
    "Al-Bara' reports sixteen or seventeen months before the qiblah changed to the Ka'bah.", "Hazrat Bara batate hain ke qibla Kaaba ki taraf badalne se pehle solah ya satrah mahine.", "Sahih al-Bukhari 40"),
  Q("sha-precede", 8, "What did the Prophet ﷺ say about fasting a day or two before Ramadan?", "Ramzan se ek do din pehle roze ke baare mein Nabi ﷺ ne kya farmaya?",
    [["It is highly recommended", "Yeh bohat mustahab hai"], ["Do not, unless it is your habitual fast", "Na rakho, siwaye aadat ke roze ke"], ["It is obligatory", "Yeh farz hai"], ["Only on Mondays", "Sirf Peer ko"]], 1,
    "None should fast a day or two before Ramadan unless it coincides with a fast he habitually keeps.", "Koi Ramzan se ek do din pehle roza na rakhe siwaye is ke ke us ki aadat ka roza ho.", "Sahih al-Bukhari 1914"),
  Q("ram-quran", 9, "In which month was the Quran sent down, according to the Quran itself?", "Quran ke mutabiq Quran kis mahine mein nazil hua?",
    [["Rajab", "Rajab"], ["Ramadan", "Ramzan"], ["Muharram", "Muharram"], ["Dhu al-Hijjah", "Zul Hijjah"]], 1,
    "“The month of Ramadan in which the Quran was revealed.”", "“Ramzan ka mahina jis mein Quran nazil kiya gaya.”", "Quran 2:185"),
  Q("ram-qadr", 9, "Laylat al-Qadr is described in the Quran as better than…", "Quran mein Laylat ul Qadr ko kis se behtar kaha gaya?",
    [["A hundred nights", "Sau raaton se"], ["A thousand months", "Hazaar mahinon se"], ["Ten years", "Das saal se"], ["Seventy days", "Sattar dinon se"]], 1,
    "Surah al-Qadr says it is better than a thousand months.", "Surah al-Qadr kehti hai ke yeh hazaar mahinon se behtar hai.", "Quran 97:3"),
  Q("ram-seek", 9, "Where did the Prophet ﷺ say to seek Laylat al-Qadr?", "Nabi ﷺ ne Laylat ul Qadr kahan talaash karne ko farmaya?",
    [["The first night of Ramadan", "Ramzan ki pehli raat"], ["The odd nights of the last ten", "Aakhri ashre ki taaq raatein"], ["Mid-Sha'ban", "Nisf Shaban"], ["The night of Eid", "Eid ki raat"]], 1,
    "He said: search for it in the odd nights of the last ten days of Ramadan.", "Aap ne farmaya: ise Ramzan ke aakhri das dinon ki taaq raaton mein talaash karo.", "Sahih al-Bukhari 2017"),
  Q("ram-fath", 9, "In which month did the Prophet ﷺ set out to conquer Makkah?", "Nabi ﷺ Fatah-e-Makkah ke liye kis mahine mein nikle?",
    [["Ramadan", "Ramzan"], ["Shawwal", "Shawwal"], ["Muharram", "Muharram"], ["Rajab", "Rajab"]], 0,
    "Ibn 'Abbas said the Prophet ﷺ went out for the conquest during Ramadan.", "Ibn Abbas ne farmaya ke Nabi ﷺ fatah ke liye Ramzan mein nikle.", "Sahih al-Bukhari 4275"),
  Q("ram-fitr", 9, "When should Zakat al-Fitr be paid, according to the hadith of Ibn 'Umar?", "Ibn Umar ki hadith ke mutabiq sadqa-e-fitr kab ada karna chahiye?",
    [["After Eid prayer", "Eid ki namaz ke baad"], ["Before people go out to the Eid prayer", "Eid ki namaz ke liye nikalne se pehle"], ["In Sha'ban", "Shaban mein"], ["At any time in the year", "Saal mein kabhi bhi"]], 1,
    "He ordered it to be paid before people went out to the Eid prayer.", "Aap ne hukm diya ke Eid ki namaz ke liye nikalne se pehle ada kiya jaye.", "Sahih al-Bukhari 1503"),
  Q("shw-six", 10, "Fasting Ramadan and then six days of Shawwal is like…", "Ramzan ke roze phir Shawwal ke chhe roze aise hain jaise…",
    [["Fasting perpetually", "Hamesha roza rakhna"], ["Performing Hajj", "Hajj karna"], ["Fasting two months", "Do mahine ke roze"], ["Giving all your wealth", "Saara maal de dena"]], 0,
    "The Prophet ﷺ said it is as if one fasted perpetually.", "Nabi ﷺ ne farmaya: goya us ne hamesha roza rakha.", "Sahih Muslim 2758 (hadith-api numbering)"),
  Q("shw-eid", 10, "What did the Prophet ﷺ say replaced the two pre-Islamic days of play in Madinah?", "Nabi ﷺ ne farmaya ke Madina ke jahiliyat ke do khel ke dinon ki jagah kya diya gaya?",
    [["Two days of fasting", "Do roze"], ["The two Eids: of sacrifice and of breaking the fast", "Do Eidein: qurbani aur fitr"], ["Jumu'ah and 'Arafah", "Juma aur Arafah"], ["Mondays and Thursdays", "Peer aur Jumeraat"]], 1,
    "He said Allah substituted something better: the day of sacrifice and the day of breaking the fast.", "Aap ne farmaya: Allah ne un se behtar diye — qurbani ka din aur fitr ka din.", "Sunan Abi Dawud 1134 (Al-Albani: Sahih)"),
  Q("shw-eidfast", 10, "What is the ruling on fasting on the day of Eid?", "Eid ke din roza rakhne ka kya hukm hai?",
    [["Recommended", "Mustahab"], ["Forbidden", "Mana"], ["Obligatory", "Farz"], ["Only for travellers", "Sirf musafir ke liye"]], 1,
    "'Umar said the Prophet ﷺ forbade fasting on the day of breaking the fast and the day of sacrifice.", "Hazrat Umar ne farmaya ke Nabi ﷺ ne fitr aur qurbani ke din roza rakhne se mana farmaya.", "Sahih al-Bukhari 1990"),
  Q("dq-umrah", 11, "In which month were most of the Prophet's ﷺ 'umrahs?", "Nabi ﷺ ke aksar umre kis mahine mein hue?",
    [["Ramadan", "Ramzan"], ["Dhu al-Qa'dah", "Zul Qadah"], ["Rajab", "Rajab"], ["Muharram", "Muharram"]], 1,
    "He performed four 'umrahs, all in Dhu al-Qa'dah except the one with his Hajj.", "Aap ne chaar umre kiye, sab Zul Qadah mein siwaye Hajj wale ke.", "Sahih al-Bukhari 1780"),
  Q("dq-hajj-months", 11, "Which verse says “Hajj is in known months”?", "Kaunsi aayat kehti hai ke “Hajj maloom mahinon mein hai”?",
    [["Quran 2:197", "Quran 2:197"], ["Quran 9:36", "Quran 9:36"], ["Quran 3:97", "Quran 3:97"], ["Quran 22:27", "Quran 22:27"]], 0,
    "Quran 2:197 opens: Hajj is in well-known months.", "Quran 2:197 ka aaghaz: Hajj maloom mahinon mein hai.", "Quran 2:197"),
  Q("dh-ten", 12, "Which days did the Prophet ﷺ say good deeds are most beloved in, above all other days?", "Nabi ﷺ ne kin dinon ke nek aamaal ko sab dinon se afzal farmaya?",
    [["The first ten of Dhu al-Hijjah", "Zul Hijjah ke pehle das din"], ["The first ten of Muharram", "Muharram ke pehle das din"], ["The last ten of Sha'ban", "Shaban ke aakhri das din"], ["The days of Safar", "Safar ke din"]], 0,
    "No good deeds on other days are superior to those done on these (first ten of Dhu al-Hijjah).", "Doosre dinon ke nek aamaal in (Zul Hijjah ke pehle das) dinon se afzal nahin.", "Sahih al-Bukhari 969"),
  Q("dh-arafah", 12, "Fasting the Day of 'Arafah expiates the sins of…", "Youm-e-Arafah ka roza kin gunahon ka kaffara hai?",
    [["The preceding and the coming year", "Pichle aur agle saal ke"], ["One month", "Ek mahine ke"], ["The past week", "Pichle hafte ke"], ["Only that day", "Sirf us din ke"]], 0,
    "The Prophet ﷺ said it expiates the sins of the preceding year and the coming year.", "Nabi ﷺ ne farmaya: yeh pichle aur agle saal ke gunahon ka kaffara hai.", "Sahih Muslim 2747 (hadith-api numbering)"),
  Q("dh-tashriq", 12, "The days of tashriq are described by the Prophet ﷺ as days of…", "Nabi ﷺ ne ayyam-e-tashreeq ko kin dinon se tabeer kiya?",
    [["Fasting", "Roze"], ["Eating and drinking", "Khane peene"], ["Silence", "Khamoshi"], ["Travel", "Safar"]], 1,
    "He said the days of tashriq are days of eating and drinking.", "Aap ne farmaya: ayyam-e-tashreeq khane peene ke din hain.", "Sahih Muslim 2677 (hadith-api numbering)"),
  Q("dh-perfected", 12, "Where was “This day I have perfected your religion” (5:3) revealed, according to 'Umar?", "Hazrat Umar ke mutabiq “aaj maine tumhara deen mukammal kar diya” (5:3) kahan nazil hui?",
    [["At 'Arafah", "Arafah mein"], ["In the cave of Hira", "Ghaar-e-Hira mein"], ["At Badr", "Badr mein"], ["In Ta'if", "Taif mein"]], 0,
    "'Umar said it was revealed on a Friday while the Prophet ﷺ was at 'Arafah.", "Hazrat Umar ne farmaya ke yeh Juma ke din nazil hui jab Nabi ﷺ Arafah mein thay.", "Sahih al-Bukhari 45"),
];

/** Up to `n` quiz questions for a month: its own first, then general calendar questions, then the rest. */
export function quizForMonth(month: number, n = 5, rand: () => number = Math.random): MonthQuizQ[] {
  const shuffle = <T,>(a: T[]) => a.map((x) => [rand(), x] as const).sort((p, r) => p[0] - r[0]).map((p) => p[1]);
  const own = shuffle(MONTH_QUIZ.filter((x) => x.month === month));
  const general = shuffle(MONTH_QUIZ.filter((x) => x.month === 0));
  const rest = shuffle(MONTH_QUIZ.filter((x) => x.month !== month && x.month !== 0));
  return [...own, ...general, ...rest].slice(0, n);
}

export const HADITH_NUMBERING_NOTE = L(
  "Hadith numbers follow the open hadith-api dataset (fawazahmed0); Bukhari numbers match sunnah.com, while that dataset's Sahih Muslim numbering differs from some printed editions. Gradings for the Sunan are those shown in the dataset.",
  "Hadith number open hadith-api dataset (fawazahmed0) ke mutabiq hain; Bukhari ke number sunnah.com se milte hain, jabke us dataset mein Sahih Muslim ki numbering baaz chhapi hui kutub se mukhtalif hai. Sunan ki darja bandi wahi hai jo dataset mein di gayi hai.",
);
