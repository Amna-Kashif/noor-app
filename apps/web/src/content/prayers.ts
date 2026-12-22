/**
 * Prayers shown in the Namaz tracker. Benefits are paraphrases of hadith, each
 * with its reference and grading. Only well-established narrations are used;
 * widely-shared but weak ones (e.g. a fixed reward for six rak'ahs after Maghrib)
 * are deliberately omitted. Have a scholar review before publishing.
 */
export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha" | "tahajjud" | "ishraq" | "duha" | "rawatib" | "witr" | "taraweeh" | "tahiyyat";

export interface PrayerInfo {
  key: PrayerKey; name: string; arabic: string; kind: "fard" | "nafl";
  when: string; rakat: string; blurb: string;
  benefits: { text: string; reference: string; grading: string }[];
}

export const FARD: PrayerInfo[] = [
  { key: "fajr", name: "Fajr", arabic: "الفجر", kind: "fard", when: "From dawn until sunrise", rakat: "2 fard (+2 sunnah before)",
    blurb: "The prayer that begins your day under Allah's care.",
    benefits: [
      { text: "Whoever prays Fajr is in the protection of Allah.", reference: "Sahih Muslim 657", grading: "Sahih" },
      { text: "The two rak'ahs of Fajr (sunnah) are better than this world and everything in it.", reference: "Sahih Muslim 725", grading: "Sahih" },
    ] },
  { key: "dhuhr", name: "Dhuhr", arabic: "الظهر", kind: "fard", when: "After the sun passes its zenith", rakat: "4 fard (+4 or 2 sunnah before, 2 after)",
    blurb: "A pause in the middle of the day to reconnect.",
    benefits: [
      { text: "Whoever is regular in four rak'ahs before Dhuhr and four after, Allah will forbid the Fire for him.", reference: "Jami at-Tirmidhi 428", grading: "Sahih (al-Albani)" },
      { text: "The five daily prayers are like a river at your door in which you bathe five times a day — no dirt would remain.", reference: "Sahih al-Bukhari 528; Sahih Muslim 667", grading: "Sahih (agreed upon)" },
    ] },
  { key: "asr", name: "Asr", arabic: "العصر", kind: "fard", when: "Afternoon until sunset", rakat: "4 fard",
    blurb: "The prayer the Prophet ﷺ warned us never to neglect.",
    benefits: [
      { text: "Whoever misses the Asr prayer, it is as if he has lost his family and wealth.", reference: "Sahih al-Bukhari 552; Sahih Muslim 626", grading: "Sahih (agreed upon)" },
    ] },
  { key: "maghrib", name: "Maghrib", arabic: "المغرب", kind: "fard", when: "Right after sunset (iftar time in Ramadan)", rakat: "3 fard (+2 sunnah after)",
    blurb: "Break your fast, then stand before the One who fed you.",
    benefits: [
      { text: "Each prayer offered on time washes away minor sins committed between prayers.", reference: "Sahih Muslim 667 (the river hadith)", grading: "Sahih" },
    ] },
  { key: "isha", name: "Isha", arabic: "العشاء", kind: "fard", when: "Once twilight has gone until midnight", rakat: "4 fard (+2 sunnah after, then Witr)",
    blurb: "Close your day with prayer.",
    benefits: [
      { text: "Whoever prays Isha in congregation is as if he stood half the night; whoever also prays Fajr in congregation is as if he prayed the whole night.", reference: "Sahih Muslim 656", grading: "Sahih" },
    ] },
];

export const NAFL: PrayerInfo[] = [
  { key: "tahajjud", name: "Tahajjud", arabic: "التهجد", kind: "nafl", when: "After sleeping, best in the last third of the night (before Fajr)", rakat: "2 rak'ahs at a time, as many as you can",
    blurb: "The quiet prayer of the night — when du'a is closest to being answered.",
    benefits: [
      { text: "The best prayer after the obligatory prayers is the prayer in the middle of the night.", reference: "Sahih Muslim 1163", grading: "Sahih" },
      { text: "Our Lord descends each night to the lowest heaven in its last third and says: Who is calling upon Me that I may answer? Who is asking of Me that I may give? Who is seeking forgiveness that I may forgive?", reference: "Sahih al-Bukhari 1145; Sahih Muslim 758", grading: "Sahih (agreed upon)" },
      { text: "Hold fast to night prayer: it was the habit of the righteous before you, it draws you nearer to your Lord, erases bad deeds and prevents sin.", reference: "Jami at-Tirmidhi 3549", grading: "Sahih li-ghayrihi / hasan (as graded by scholars)" },
    ] },
  { key: "witr", name: "Witr", arabic: "الوتر", kind: "nafl", when: "After Isha until Fajr — ideally your last prayer of the night", rakat: "1, 3, 5 … (odd number)",
    blurb: "An odd-numbered prayer that seals the night.",
    benefits: [
      { text: "Make Witr the last of your prayers at night.", reference: "Sahih al-Bukhari 998; Sahih Muslim 751", grading: "Sahih (agreed upon)" },
      { text: "Allah is One and loves what is odd (Witr) — so pray Witr, O people of the Quran.", reference: "Sunan Abi Dawud 1416; Jami at-Tirmidhi 453", grading: "Sahih (al-Albani)" },
    ] },
  { key: "taraweeh", name: "Taraweeh / Qiyam of Ramadan", arabic: "التراويح", kind: "nafl", when: "After Isha, during Ramadan nights", rakat: "8 or 20 rak'ahs depending on school, in pairs",
    blurb: "The special night prayer of Ramadan — a chance to hear the Quran in full.",
    benefits: [
      { text: "Whoever stands in prayer during the nights of Ramadan out of faith and seeking reward, his previous sins will be forgiven.", reference: "Sahih al-Bukhari 37; Sahih Muslim 759", grading: "Sahih (agreed upon)" },
    ] },
  { key: "ishraq", name: "Ishraq", arabic: "الإشراق", kind: "nafl", when: "About 15–20 minutes after sunrise, after sitting in dhikr following Fajr", rakat: "2 rak'ahs",
    blurb: "Stay after Fajr in remembrance, then pray as the sun rises.",
    benefits: [
      { text: "Whoever prays Fajr in congregation, then sits remembering Allah until the sun rises, then prays two rak'ahs, will have a reward like that of Hajj and Umrah — complete, complete, complete.", reference: "Jami at-Tirmidhi 586", grading: "Hasan (al-Albani)" },
    ] },
  { key: "duha", name: "Duha (Awwabin)", arabic: "الضحى", kind: "nafl", when: "From shortly after sunrise until just before Dhuhr; best when the day has warmed", rakat: "2 to 8 rak'ahs",
    blurb: "A mid-morning prayer that is your daily thanks for your body.",
    benefits: [
      { text: "Charity is due every morning on each joint of your body; two rak'ahs of Duha suffice in place of all of it.", reference: "Sahih Muslim 720", grading: "Sahih" },
      { text: "The prayer of the Awwabin (those who constantly turn to Allah) is when the young camels' feet get burnt by the heat of the sand.", reference: "Sahih Muslim 748", grading: "Sahih" },
    ] },
  { key: "rawatib", name: "Sunnah Rawatib (12 rak'ahs)", arabic: "السنن الرواتب", kind: "nafl", when: "Around the five prayers: 2 before Fajr, 4 before + 2 after Dhuhr, 2 after Maghrib, 2 after Isha", rakat: "12 rak'ahs in the day and night",
    blurb: "The regular sunnah that surrounds your fard prayers.",
    benefits: [
      { text: "Whoever prays twelve rak'ahs in a day and night voluntarily, a house will be built for him in Paradise.", reference: "Sahih Muslim 728", grading: "Sahih" },
      { text: "Voluntary prayers make up for any shortcomings in the obligatory prayers on the Day of Judgment.", reference: "Sunan Abi Dawud 864; Jami at-Tirmidhi 413", grading: "Sahih (al-Albani)" },
    ] },
  { key: "tahiyyat", name: "Tahiyyat al-Masjid", arabic: "تحية المسجد", kind: "nafl", when: "On entering a mosque, before sitting", rakat: "2 rak'ahs",
    blurb: "A greeting to Allah's house.",
    benefits: [
      { text: "When one of you enters the mosque, let him not sit until he has prayed two rak'ahs.", reference: "Sahih al-Bukhari 444; Sahih Muslim 714", grading: "Sahih (agreed upon)" },
    ] },
];

export const ALL_PRAYERS = [...FARD, ...NAFL];
export const NAFL_KEYS = NAFL.map((p) => p.key);
