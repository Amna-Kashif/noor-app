import type { Localized } from "@/i18n";
import type { Schedule, Emphasis } from "@/lib/hijri-engine";
import { EVERY_MONTH, MONTHS, type EntryType, type MonthEntry, type QuranRef, type Source } from "./months";

/**
 * Islamic occasions (nights, days, seasons, weekly times). Dates are NEVER stored here: each occasion carries a
 * `schedule` that the Hijri engine (src/lib/hijri-engine.ts) resolves for the user's calendar and offset.
 *
 * Content rules (checked by occasions.test.ts):
 *  - Every occasion has a `status` using the same four labels as the monthly guidance, and an honest `dateNote`.
 *  - Sources are NOT duplicated: an occasion points at entries of src/content/months.ts (`entries`), whose hadith
 *    numbers were checked against the hadith-api dataset. Occasion-only entries (Friday, Monday/Thursday) are below
 *    and were checked the same way (Bukhari 935, Abu Dawud 1047).
 *  - No Quranic Arabic is stored. Du'as are Quran references loaded by <QuranPassage>. They are *general* du'as, not
 *    a prescribed text for the night.
 *  - Nothing here promises a reward for a particular night, prescribes a prayer count, or names a Surah to recite.
 *  - Roman Urdu is an unreviewed draft. Every religious statement needs scholarly review before wide release.
 */
export type Kind = "night" | "day" | "season" | "weekly";
export interface Occasion {
  id: string;
  glyph: string;
  /** Arabic name (a name, not Quranic text). */
  arabic?: string;
  kind: Kind;
  schedule: Schedule;
  emphasis: Emphasis;
  /** Hijri month page this belongs to (1–12). */
  month: number;
  status: EntryType;
  title: Localized<string>;
  tagline: Localized<string>;
  about: Localized<string>;
  /** How the date is reckoned and where scholars or regions differ. */
  dateNote: Localized<string>;
  /** What not to believe or do without evidence. */
  avoid: Localized<string>;
  reflection: Localized<string>;
  /** Established acts, each pointing at the sources that establish it. */
  established: { text: Localized<string>; sources: Source[] }[];
  /** ids of entries in months.ts (or EVERY_MONTH / OWN_ENTRIES) shown as the evidence. */
  entries: string[];
  /** General Quranic supplications (references only). */
  duas: QuranRef[];
  /** Related learning inside the app. */
  related: { href: string; label: Localized<string> }[];
  /** Shown while reviewing content: what a qualified reviewer must confirm. */
  review: Localized<string>;
}

const L = (en: string, ur: string): Localized<string> => ({ en, "ur-Latn": ur });
const q = (surah: number, from: number, to = from): Source => ({ kind: "quran", surah, from, to });
const h = (collection: "bukhari" | "muslim" | "abudawud" | "tirmidhi" | "nasai" | "ibnmajah", number: number, grade?: string): Source => ({ kind: "hadith", collection, number, ...(grade ? { grade } : {}) });
const dua = (surah: number, from: number, to = from): QuranRef => ({ surah, from, to });

/** Entries that belong to an occasion but not to a single month. */
export const OWN_ENTRIES: MonthEntry[] = [
  {
    id: "jum-best", type: "established", section: "days",
    title: L("Friday: the best of days", "Jumu'a: behtareen din"),
    text: L("The Prophet ﷺ said that among the most excellent of days is Friday: Adam was created on it, and on it he died. He also spoke of an hour on Friday in which a praying Muslim who asks Allah for something will be granted it, and he showed how short that time is.",
      "Nabi ﷺ ne farmaya ke behtareen dinon mein Jumu'a hai: is din Adam (alaihis salam) paida hue aur isi din wafat paayi. Aap ne Jumu'a ki ek ghari ka bhi zikr kiya jis mein namaz parhne wala musalman Allah se jo maange woh use ata hota hai, aur is ghari ki mukhtasari ka ishara kiya."),
    sources: [h("abudawud", 1047, "Al-Albani: Sahih; Shuaib Al Arnaut: Sahih Lighairihi; Zubair Ali Zai: Daif"), h("bukhari", 935), q(62, 9, 10)],
  },
];

const ALL_ENTRIES: MonthEntry[] = [...MONTHS.flatMap((m) => m.entries), ...EVERY_MONTH, ...OWN_ENTRIES];
export const entryById = (id: string): MonthEntry | undefined => ALL_ENTRIES.find((e) => e.id === id);

const GENERAL_DUAS = {
  forgive: dua(7, 23), world: dua(2, 201), knowledge: dua(20, 114), family: dua(25, 74), steadfast: dua(3, 8),
  prayer: dua(14, 40, 41), mercy: dua(23, 118), brothers: dua(59, 10), burden: dua(2, 286),
};

export const OCCASIONS: Occasion[] = [
  {
    id: "islamic-new-year", glyph: "🌙", arabic: "رَأْس السَّنَة الهِجْرِيَّة", kind: "day", schedule: { type: "hijri", month: 1, day: 1 }, emphasis: "both", month: 1, status: "historical",
    title: L("Islamic New Year (1 Muharram)", "Islami Naya Saal (1 Muharram)"),
    tagline: L("The first day of the Hijri year, counted from the Hijrah.", "Hijri saal ka pehla din, jo Hijrat se gina jaata hai."),
    about: L("The Hijri calendar was set in the time of Caliph 'Umar ibn al-Khattab, counting from the Prophet's ﷺ migration to Madinah, with Muharram as its first month. It is a good moment to take stock of a year and renew intentions.",
      "Hijri calendar Hazrat Umar bin al-Khattab ke daur mein muqarrar hua, jo Nabi ﷺ ki Madina hijrat se shuru hota hai aur Muharram is ka pehla mahina hai. Yeh saal ka jaiza lene aur niyyat taza karne ka acha mauqa hai."),
    dateNote: L("The date follows the new moon. Saudi Arabia's calculated calendar and local moon-sighting committees can differ by a day.", "Tareekh naye chaand se judi hai. Saudi hisabi calendar aur maqami ruet-e-hilal committees mein ek din ka farq ho sakta hai."),
    avoid: L("No special prayer, fast or celebration for the new year is established in the Quran or authentic hadith. Greeting customs are a matter of local habit.", "Naye saal ke liye koi khaas namaz, roza ya jashn Quran ya sahih hadith se saabit nahin. Mubarakbad ki rasmein maqami aadat hain."),
    reflection: L("What one habit would you like to carry through this whole Hijri year?", "Is poore Hijri saal ke liye aap kaunsi ek aadat jaari rakhna chahte hain?"),
    established: [], entries: ["muh-calendar", "muh-newyear-custom"], duas: [GENERAL_DUAS.steadfast, GENERAL_DUAS.forgive],
    related: [{ href: "/monthly-guidance?month=1", label: L("Muharram guidance", "Muharram ki rehnumai") }, { href: "/daily-goals", label: L("Set a yearly goal", "Saalana hadaf banayein") }],
    review: L("Confirm the historical account of the calendar's introduction.", "Calendar ke aaghaz ke tareekhi bayan ki tasdeeq karwayein."),
  },
  {
    id: "ashura", glyph: "🕊️", arabic: "عَاشُورَاء", kind: "day", schedule: { type: "hijri", month: 1, day: 9, toDay: 10 }, emphasis: "day", month: 1, status: "established",
    title: L("Tasu'a and Ashura (9–10 Muharram)", "Tasu'a aur Ashura (9–10 Muharram)"),
    tagline: L("A day of fasting that the Prophet ﷺ kept and encouraged.", "Roze ka din jo Nabi ﷺ ne rakha aur jis ki targheeb di."),
    about: L("The Prophet ﷺ fasted on the 10th of Muharram, and said he intended to add the 9th. Fasting Ashura is recognised by the sources as expiating the previous year's minor wrongs, according to the narration in Sahih Muslim.",
      "Nabi ﷺ ne 10 Muharram ka roza rakha aur 9 Muharram ka bhi irada farmaya. Sahih Muslim ki riwayat ke mutabiq Ashura ka roza guzishta saal ke chhote gunahon ka kaffara hai."),
    dateNote: L("If the start of Muharram differs in your region, Ashura moves with it. Many scholars encourage fasting the 9th and 10th (or the 10th and 11th) to be safe.", "Agar aap ke ilaqe mein Muharram ka aaghaz mukhtalif ho to Ashura bhi usi ke saath badal jaata hai. Ehtiyat ke taur par aksar ulama 9 aur 10 (ya 10 aur 11) ke roze ki targheeb dete hain."),
    avoid: L("Specific foods, prayers or gatherings for Ashura are not established. Accounts of later events on this date are historical, not acts of worship.", "Ashura ke liye makhsoos khane, namazein ya mehfilein saabit nahin. Is tareekh par baad ke waqiyaat tareekhi hain, ibadat nahin."),
    reflection: L("What did the day teach about gratitude and about standing for justice with patience?", "Is din ne shukr aur sabr ke saath insaaf par qaim rehne ke baare mein kya sikhaya?"),
    established: [],
    entries: ["muh-tasua", "muh-ashura", "muh-fast"], duas: [GENERAL_DUAS.mercy, GENERAL_DUAS.steadfast],
    related: [{ href: "/fasting", label: L("Log your fast", "Roza darj karein") }, { href: "/stories", label: L("Prophet stories", "Anbiya ke qissay") }],
    review: L("Confirm wording of the Ashura narrations and the 9th/11th guidance.", "Ashura ki riwayaat aur 9/11 ki rehnumai ke alfaz ki tasdeeq karwayein."),
  },
  {
    id: "mawlid", glyph: "🌿", arabic: "المَوْلِد النَّبَوِي", kind: "day", schedule: { type: "hijri", month: 3, day: 12 }, emphasis: "both", month: 3, status: "scholarlyDifference",
    title: L("12 Rabi' al-Awwal (the Prophet's ﷺ birth and passing)", "12 Rabi ul Awwal (Nabi ﷺ ki wiladat aur wafat)"),
    tagline: L("A date scholars and historians discuss, and communities observe differently.", "Aisi tareekh jis par ulama aur moarrikheen baat karte hain aur ilaqe alag tarah se manate hain."),
    about: L("The 12th of Rabi' al-Awwal is the date many sources give for the Prophet's ﷺ birth, though historians also report other dates, and the same date is also given for his passing. Whether to hold gatherings is a long-standing scholarly difference. Learning his biography and sending salawat are welcome on every day.",
      "12 Rabi ul Awwal ko bohat se maakhaz Nabi ﷺ ki wiladat ki tareekh batate hain, magar moarrikheen doosri tareekhein bhi naql karte hain, aur isi tareekh ko wafat ki tareekh bhi kaha gaya hai. Mehfilein karna ya na karna ulama ka purana ikhtilaf hai. Seerat parhna aur durood bhejna har din pasandeeda hai."),
    dateNote: L("The year is established (the Year of the Elephant); the day is not agreed. Some scholars prefer the 9th, others the 12th.", "Saal tay hai (Aam ul Feel); din par ittifaq nahin. Kuch ulama 9 aur kuch 12 tareekh ko tarjeeh dete hain."),
    avoid: L("Do not treat any particular way of celebrating as obligatory or forbidden without checking your own scholars' reasoning; each side gives its evidence.", "Jashn manane ke kisi ek tareeqe ko apne ulama ki daleel dekhe baghair farz ya haram na samjhein; har fareeq apni daleel deta hai."),
    reflection: L("How would you like to know the Prophet ﷺ better this month, in character and conduct?", "Aap is mahine Nabi ﷺ ko akhlaq aur kirdar mein behtar kaise jaanna chahenge?"),
    established: [{ text: L("Fasting on Mondays, the day he was born and revelation began.", "Peer ke roze, jis din aap ki wiladat hui aur wahi ka aaghaz hua."), sources: [h("muslim", 2747)] }],
    entries: ["rab1-birthdate", "rab1-mawlid", "rab1-monday"], duas: [GENERAL_DUAS.family, GENERAL_DUAS.steadfast],
    related: [{ href: "/stories/muhammad", label: L("The Prophet's ﷺ life", "Nabi ﷺ ki zindagi") }, { href: "/ahadees", label: L("Ahadees", "Ahadees") }],
    review: L("This one most needs reviewers from the communities that will use it, to keep the presentation even-handed.", "Is par un ilaqon ke ulama se nazar-e-sani zaroori hai jo isey istemal karenge, takay tehreer mutawazin rahe."),
  },
  {
    id: "rajab-begins", glyph: "🌙", arabic: "رَجَب", kind: "season", schedule: { type: "hijri", month: 7, day: 1 }, emphasis: "both", month: 7, status: "established",
    title: L("Rajab begins (first night and first day)", "Rajab ka aaghaz (pehli raat aur pehla din)"),
    tagline: L("A sacred month begins, and the run-up to Ramadan with it.", "Hurmat wala mahina shuru hota hai, aur Ramzan ki tayyari ka silsila bhi."),
    about: L("Rajab is one of the four sacred months named in the Quran, in which believers are told not to wrong themselves. It is also about two months before Ramadan, so many people use it to start good habits early.",
      "Rajab un chaar hurmat wale mahinon mein se hai jin ka zikr Quran mein hai aur jin mein apne upar zulm se mana kiya gaya. Yeh Ramzan se taqriban do mahine pehle bhi hai, is liye bohat se log isey acchi aadatein shuru karne ke liye istemal karte hain."),
    dateNote: L("The first night begins at sunset before 1 Rajab. Calculated calendars and local moon sighting can differ by a day, so check your region's announcement.", "Pehli raat 1 Rajab se pehle ke ghuroob-e-aftab par shuru hoti hai. Hisabi calendar aur maqami chaand dekhne mein ek din ka farq ho sakta hai, apne ilaqe ka elan dekh lein."),
    avoid: L("No authentic hadith establishes a special prayer, a fixed fast or a promised reward for the first night or first day of Rajab. The 'Raghaib' prayer on the first Friday night of Rajab is rejected by hadith scholars as fabricated. A well-known 'Allahumma barik lana fi Rajab…' supplication is narrated with a weak chain.",
      "Rajab ki pehli raat ya pehle din ke liye koi sahih hadith khaas namaz, muqarrar roza ya wada kiya hua ajar saabit nahin karti. Rajab ki pehli Jumu'a ki raat ki ‘Raghaib’ namaz ko muhaddiseen ne mauzu' qaraar diya hai. ‘Allahumma barik lana fi Rajab…’ wali mashhoor dua zaeef sanad se manqool hai."),
    reflection: L("The sacred months ask for extra care. Which wrong are you ready to leave this month?", "Hurmat wale mahine ziyada ehtiyat maangte hain. Is mahine aap kaunsa gunah chhodne ko tayyar hain?"),
    established: [
      { text: L("Honour the sacred months and avoid wronging yourself.", "Hurmat wale mahinon ka ehtiram karein aur apne upar zulm se bachein."), sources: [q(9, 36)] },
    ],
    entries: ["raj-sacred", "raj-fasts", "raj-custom"], duas: [GENERAL_DUAS.forgive, GENERAL_DUAS.world],
    related: [{ href: "/monthly-guidance?month=7", label: L("Rajab guidance", "Rajab ki rehnumai") }, { href: "/fasting", label: L("Voluntary fasts", "Nafli roze") }, { href: "/quran/17", label: L("Surah al-Isra'", "Surah Bani Israel") }],
    review: L("Confirm the grading statements about the Rajab narrations and the 'Raghaib' prayer with a hadith specialist.", "Rajab ki riwayaat aur ‘Raghaib’ namaz ke darje ki tasdeeq kisi muhaddis se karwayein."),
  },
  {
    id: "shab-e-miraj", glyph: "🌌", arabic: "لَيْلَة الإِسْرَاء وَالمِعْرَاج", kind: "night", schedule: { type: "hijri", month: 7, day: 27 }, emphasis: "night", month: 7, status: "scholarlyDifference",
    title: L("Shab-e-Mi'raj (Isra' and Mi'raj)", "Shab-e-Meraj (Isra aur Meraj)"),
    tagline: L("The Night Journey is certain; its date and how to mark it are discussed.", "Raat ka safar yaqeeni hai; is ki tareekh aur manane ka tareeqa ahl-e-ilm ke darmiyan zer-e-bahas hai."),
    about: L("The Quran tells of the Night Journey from the Sacred Mosque to al-Aqsa and the Prophet's ﷺ ascent, and the hadith report that the five daily prayers were established in it. Its lasting lesson is the importance of prayer.",
      "Quran masjid-e-haram se masjid-e-aqsa tak raat ke safar aur Nabi ﷺ ke aasmano par jaane ka zikr karta hai, aur ahadees bataati hain ke is mein paanch waqt ki namaz muqarrar hui. Is ka sab se bada sabaq namaz ki ahmiyat hai."),
    dateNote: L("The 27th of Rajab is widely observed, but classical historians give different months and years, so the date is not established. Which night is called Shab-e-Mi'raj also depends on how your region counts the 26th/27th.", "27 Rajab bohat se ilaqon mein manayi jaati hai, magar qadeem moarrikheen mukhtalif mahine aur saal batate hain, is liye tareekh saabit nahin. Shab-e-Meraj kaunsi raat ko kehte hain yeh is par bhi munhasir hai ke aap ka ilaqa 26/27 ko kaise ginta hai."),
    avoid: L("No specific prayer, number of rak'ahs, fast or reward is established for this night, and the narrations that give them are not authentic. Scholars differ on whether to hold gatherings; learning the event and praying well are agreed good.", "Is raat ke liye koi khaas namaz, rakaton ki tadaad, roza ya ajar saabit nahin, aur jo riwayaat ye batati hain woh sahih nahin. Mehfil karne par ulama mein ikhtilaf hai; waqiye ko samajhna aur namaz ko behtar banana sab ke nazdeek acha hai."),
    reflection: L("Ask yourself honestly: how is your fard prayer, and what would make it more present?", "Khud se sach puchhein: aap ki farz namaz kaisi hai, aur use dil ke zyada qareeb kaise laaya jaye?"),
    established: [
      { text: L("The Night Journey and ascent are established by the Quran.", "Isra aur Meraj Quran se saabit hain."), sources: [q(17, 1), q(53, 13, 18)] },
      { text: L("Five daily prayers were prescribed on that journey: keep them well.", "Paanch waqt ki namaz is safar mein muqarrar hui: unki hifazat karein."), sources: [h("bukhari", 349)] },
    ],
    entries: ["raj-isra", "raj-custom"], duas: [GENERAL_DUAS.knowledge, GENERAL_DUAS.prayer],
    related: [{ href: "/quran/17", label: L("Surah al-Isra'", "Surah Bani Israel") }, { href: "/namaz", label: L("Prayer tracker", "Namaz tracker") }, { href: "/stories/muhammad", label: L("The Prophet's ﷺ life", "Nabi ﷺ ki zindagi") }],
    review: L("Confirm the framing of the date difference and the scholarly positions on commemorating the night.", "Tareekh ke ikhtilaf aur raat manane par ulama ke mauqif ke bayan ki tasdeeq karwayein."),
  },
  {
    id: "shab-e-barat", glyph: "🕯️", arabic: "لَيْلَة النِّصْف مِنْ شَعْبَان", kind: "night", schedule: { type: "hijri", month: 8, day: 15 }, emphasis: "night", month: 8, status: "scholarlyDifference",
    title: L("Shab-e-Bara'at (mid-Sha'ban night)", "Shab-e-Baraat (nisf Shaban ki raat)"),
    tagline: L("The night of the 15th of Sha'ban, on which scholars differ.", "15 Shaban ki raat, jis par ulama ka ikhtilaf hai."),
    about: L("Several narrations mention the middle night of Sha'ban. Scholars grade them differently: some accept that the night has a virtue (through supporting chains) and encourage private worship and seeking forgiveness; others say nothing specific is established and discourage making it a special rite.",
      "Kayi riwayaat mein nisf Shaban ki raat ka zikr hai. Ulama unka darja mukhtalif batate hain: kuch (mutaaddid sanadon ki wajah se) is raat ki fazeelat maante hain aur infiradi ibadat aur istighfar ki targheeb dete hain; doosre kehte hain ke koi khaas baat saabit nahin aur isey makhsoos rasm banane se mana karte hain."),
    dateNote: L("The night is the one before the 15th day of Sha'ban. Your region's moon-sighting decides which evening that is.", "Yeh 15 Shaban ke din se pehle ki raat hai. Kaunsi shaam hai, yeh aap ke ilaqe ka chaand dekhna tay karta hai."),
    avoid: L("Fixed prayers (such as a set number of rak'ahs), fasting the 15th as a fixed rite, and gatherings for halwa, lights or fireworks have no authentic basis; fireworks can hurt people. What is firmly established is fasting the white days (13th, 14th, 15th) every month, and fasting often in Sha'ban.",
      "Muqarrar namazein (maslan rakaton ki tadaad), 15 tareekh ka roza bataur muqarrar rasm, aur halwa, chiraghan ya aatishbazi ki mehfilon ki koi sahih asaas nahin; aatishbazi se logon ko nuqsan ho sakta hai. Jo cheez pakki saabit hai woh har mahine ayyam-e-beez (13, 14, 15) ke roze aur Shaban mein kasrat se roze hain."),
    reflection: L("Whom do you need to forgive, or ask forgiveness from, before Ramadan arrives?", "Ramzan aane se pehle aap ko kise maaf karna hai ya kis se maafi maangni hai?"),
    established: [
      { text: L("Fast generously in Sha'ban; this was his practice.", "Shaban mein kasrat se roze rakhein; yeh Nabi ﷺ ka maamool tha."), sources: [h("bukhari", 1969)] },
      { text: L("Fast the white days (13th–15th) of any month.", "Kisi bhi mahine ayyam-e-beez (13–15) ke roze rakhein."), sources: [h("tirmidhi", 761, "Al-Albani: Hasan Sahih"), h("nasai", 2422, "Al-Albani: Hasan")] },
    ],
    entries: ["sha-mid", "sha-fast", "sha-custom", "all-bid"], duas: [GENERAL_DUAS.forgive, GENERAL_DUAS.brothers],
    related: [{ href: "/monthly-guidance?month=8", label: L("Sha'ban guidance", "Shaban ki rehnumai") }, { href: "/fasting", label: L("Qada and voluntary fasts", "Qaza aur nafli roze") }, { href: "/khatam", label: L("Plan a khatam", "Khatam ka plan") }],
    review: L("Confirm the grading summary of the mid-Sha'ban narrations and present both scholarly positions in their own words.", "Nisf Shaban ki riwayaat ke darjon ka khulasa aur dono ilmi mauqif unke apne alfaz mein darj karwayein."),
  },
  {
    id: "ramadan-begins", glyph: "🌙", arabic: "رَمَضَان", kind: "season", schedule: { type: "hijri", month: 9, day: 1 }, emphasis: "both", month: 9, status: "established",
    title: L("Ramadan begins (first night and first day)", "Ramzan ka aaghaz (pehli raat aur pehla din)"),
    tagline: L("The month of fasting, the Quran and mercy begins.", "Roze, Quran aur rehmat ka mahina shuru hota hai."),
    about: L("Fasting Ramadan is one of the five pillars, and the Quran began to be revealed in it. Hadith describe it as a month in which the gates of Paradise are opened and the devils chained.",
      "Ramzan ke roze Islam ke paanch arkan mein se hain aur Quran isi mahine mein nazil hona shuru hua. Ahadees ise aisa mahina batati hain jis mein jannat ke darwaze khol diye jaate aur shayateen jakar diye jaate hain."),
    dateNote: L("Fasting begins on sighting the crescent or completing 30 days of Sha'ban. Countries announce on different days, and following your local authority is the usual guidance.", "Roza chaand dekhne par ya Shaban ke 30 din poore hone par shuru hota hai. Mukhtalif mulk mukhtalif din elan karte hain, aur aam rehnumai maqami idare ki pairwi hai."),
    avoid: L("Do not fast the day or two before Ramadan 'to be safe' unless it is a fast you habitually keep.", "‘Ehtiyatan’ Ramzan se ek do din pehle roza na rakhein, siwaye is ke ke woh aap ki aadat ka roza ho."),
    reflection: L("What is one thing you will give up and one you will add, for the whole month?", "Poore mahine ke liye aap ek kya chhodenge aur ek kya shamil karenge?"),
    established: [{ text: L("Begin and end fasting by sighting the crescent.", "Chaand dekh kar roza shuru aur khatam karein."), sources: [h("bukhari", 1909)] }],
    entries: ["ram-fast", "ram-gates", "sha-precede"], duas: [GENERAL_DUAS.forgive, GENERAL_DUAS.world],
    related: [{ href: "/planner", label: L("Ramadan planner", "Ramzan planner") }, { href: "/khatam", label: L("Khatam plan", "Khatam ka plan") }, { href: "/fasting", label: L("Fasting log", "Roza register") }],
    review: L("Confirm the moon-sighting statement for the regions you serve.", "Jin ilaqon ke liye hai un ke chaand ke bayan ki tasdeeq karwayein."),
  },
  {
    id: "last-ten-nights", glyph: "🕯️", arabic: "لَيْلَة القَدْر", kind: "night", schedule: { type: "hijri", month: 9, day: 21, toDay: 30 }, emphasis: "night", month: 9, status: "established",
    title: L("The last ten nights and Laylat al-Qadr", "Aakhri das raatein aur Laylat ul Qadr"),
    tagline: L("Seek the Night of Decree in the last ten nights, especially the odd ones.", "Shab-e-Qadr ko aakhri das raton, khaas kar taaq raton, mein talash karein."),
    about: L("The Quran says the Night of Decree is better than a thousand months. The Prophet ﷺ told his community to seek it in the last ten nights, and the odd nights in particular. Its exact night is not known.",
      "Quran kehta hai ke shab-e-qadr hazaar mahinon se behtar hai. Nabi ﷺ ne ummat ko isey aakhri das raton, khaas kar taaq raton, mein talash karne ka hukm diya. Is ki munazzam raat maloom nahin."),
    dateNote: L("The 27th is popular but not certain; scholars give different nights. The app marks the nights 21, 23, 25, 27 and 29 by your calendar, which may differ from your local announcement.", "27 mashhoor hai magar yaqeeni nahin; ulama mukhtalif raatein batate hain. App aap ke calendar ke hisaab se 21, 23, 25, 27 aur 29 ko nishaan karta hai, jo aap ke maqami elan se mukhtalif ho sakta hai."),
    avoid: L("No Surah, prayer count or sign (such as a particular sight in the sky) is guaranteed to confirm the night. Do not claim to know which night it was.", "Koi surah, namaz ki tadaad ya nishani (maslan aasman ka koi manzar) raat ki tasdeeq ki zamanat nahin. Yeh dawa na karein ke aap ko maloom hai woh kaunsi raat thi."),
    reflection: L("If tonight were the night, what would you ask for yourself and others?", "Agar aaj ki raat wohi raat hoti to aap apne aur doosron ke liye kya maangte?"),
    established: [
      { text: L("Seek it in the last ten nights, the odd ones in particular.", "Isey aakhri das raton, khaas kar taaq raton, mein talash karein."), sources: [h("bukhari", 2017), q(97, 1, 5)] },
      { text: L("A short supplication the Prophet ﷺ taught 'Aishah for this night.", "Chhoti dua jo Nabi ﷺ ne Hazrat Aisha ko is raat ke liye sikhayi."), sources: [h("tirmidhi", 3513, "Al-Albani: Sahih; Bashar Awad Maarouf: Hasan Sahih; Zubair Ali Zai: Daif")] },
    ],
    entries: ["ram-qadr"], duas: [GENERAL_DUAS.forgive, GENERAL_DUAS.world],
    related: [{ href: "/khatam", label: L("Khatam plan", "Khatam ka plan") }, { href: "/namaz", label: L("Night prayer", "Raat ki namaz") }, { href: "/charity", label: L("Charity", "Sadqa") }],
    review: L("Confirm the supplication wording and the grading note with a hadith specialist.", "Dua ke alfaz aur darje ke note ki tasdeeq kisi muhaddis se karwayein."),
  },
  {
    id: "eid-al-fitr", glyph: "🎉", arabic: "عِيد الفِطْر", kind: "day", schedule: { type: "hijri", month: 10, day: 1 }, emphasis: "day", month: 10, status: "established",
    title: L("Eid al-Fitr", "Eid ul Fitr"),
    tagline: L("The day of thanks after Ramadan.", "Ramzan ke baad shukr ka din."),
    about: L("Eid al-Fitr marks the end of Ramadan with prayer, charity and joy. Zakat al-Fitr is due before the Eid prayer.", "Eid ul Fitr namaz, sadqe aur khushi ke saath Ramzan ka ikhtitam hai. Sadaqa-e-Fitr Eid ki namaz se pehle ada karna hota hai."),
    dateNote: L("It begins on sighting the Shawwal crescent, or after 30 days of Ramadan. This day is where moon-sighting differences are most noticeable.", "Yeh Shawwal ka chaand dekhne par, ya Ramzan ke 30 din ke baad hota hai. Chaand ke ikhtilaf is din sab se zyada nazar aate hain."),
    avoid: L("Do not fast on Eid day; the Prophet ﷺ forbade it.", "Eid ke din roza na rakhein; Nabi ﷺ ne isse mana farmaya."),
    reflection: L("Which habit of Ramadan will you keep, even in a small way?", "Ramzan ki kaunsi aadat aap chhote paimane par bhi barqarar rakhenge?"),
    established: [{ text: L("No fasting on the day of Eid.", "Eid ke din roza nahin."), sources: [h("bukhari", 1990)] }],
    entries: ["shw-eid", "ram-fitr"], duas: [GENERAL_DUAS.prayer, GENERAL_DUAS.family],
    related: [{ href: "/charity", label: L("Give your Fitrana", "Fitrana ada karein") }, { href: "/zakat", label: L("Zakat", "Zakat") }],
    review: L("Confirm the Eid etiquette summary against the school your users follow.", "Eid ke aadaab ke khulase ko apne fiqh ke mutabiq tasdeeq karwayein."),
  },
  {
    id: "six-shawwal", glyph: "🌱", arabic: "سِتّ مِنْ شَوَّال", kind: "season", schedule: { type: "hijri", month: 10, day: 2, toDay: 30 }, emphasis: "day", month: 10, status: "established",
    title: L("Six fasts of Shawwal", "Shawwal ke chhe roze"),
    tagline: L("Six voluntary fasts after Ramadan.", "Ramzan ke baad chhe nafli roze."),
    about: L("The Prophet ﷺ said that whoever fasts Ramadan and follows it with six days of Shawwal is like one who fasted the whole year. They may be kept together or spread through the month.", "Nabi ﷺ ne farmaya ke jis ne Ramzan ke roze rakhe aur phir Shawwal ke chhe roze rakhe to goya usne poora saal roza rakha. Yeh lagataar ya mahine mein alag alag rakhe ja sakte hain."),
    dateNote: L("They begin the day after Eid, so they follow your region's Eid date.", "Yeh Eid ke agle din se shuru hote hain, is liye aap ke ilaqe ki Eid ki tareekh ke tabey hain."),
    avoid: L("Scholars differ on whether to make up missed Ramadan fasts first. A person who still owes Ramadan days should check with their own scholar.", "Ulama mein ikhtilaf hai ke pehle chhute hue Ramzan ke roze poore kiye jayein ya nahin. Jis ke zimme Ramzan ke qaza roze hon woh apne alim se poochh le."),
    reflection: L("What is a realistic plan for the six days that you can actually keep?", "Chhe dinon ke liye aisa kaunsa amli plan hai jis par aap qaim reh sakein?"),
    established: [],
    entries: ["shw-six"], duas: [GENERAL_DUAS.steadfast, GENERAL_DUAS.forgive],
    related: [{ href: "/fasting", label: L("Track the six fasts", "Chhe roze darj karein") }],
    review: L("Confirm the order-of-qada difference between schools.", "Qaza ki tarteeb ke fiqhi ikhtilaf ki tasdeeq karwayein."),
  },
  {
    id: "dhul-hijjah-ten", glyph: "🕋", arabic: "عَشْر ذِي الحِجَّة", kind: "season", schedule: { type: "hijri", month: 12, day: 1, toDay: 10 }, emphasis: "both", month: 12, status: "established",
    title: L("First ten days of Dhul Hijjah", "Zul Hijjah ke pehle das din"),
    tagline: L("Days in which good deeds are especially beloved to Allah.", "Woh din jin mein nek amal Allah ko khaas mehboob hain."),
    about: L("The Prophet ﷺ said there are no days in which good deeds are more beloved to Allah than these ten. Remembrance (takbir, tahmid, tahlil), fasting, charity and prayer are encouraged. Those who intend to offer a sacrifice are asked to leave their hair and nails.", "Nabi ﷺ ne farmaya ke in das dinon se zyada koi din nahin jin mein nek amal Allah ko mehboob hon. Zikr (takbeer, tahmeed, tahleel), roza, sadqa aur namaz ki targheeb hai. Jo qurbani ka irada rakhte hon unhein baal aur nakhun na katne ka kaha gaya hai."),
    dateNote: L("Ten days from 1 Dhul Hijjah. Hajj-related days follow Saudi Arabia's announcement, while many regions start a day later by local sighting.", "1 Zul Hijjah se das din. Hajj ke ayyam Saudi elan ke mutabiq hote hain, jabke bohat se ilaqe maqami chaand ke hisaab se ek din baad shuru karte hain."),
    avoid: L("No fixed prayer or Surah is prescribed for the ten days. Which days a person fasts is their choice; fasting on the day of Eid is forbidden.", "Das dinon ke liye koi muqarrar namaz ya surah muqarrar nahin. Kaunse din roza rakhna hai yeh insaan ka ikhtiyar hai; Eid ke din roza haram hai."),
    reflection: L("What could you do in these ten days that you would be happy to have done?", "In das dinon mein aap kaunsa kaam kar sakte hain jis par aap baad mein khush hon?"),
    established: [], entries: ["dh-ten", "dh-hair"], duas: [GENERAL_DUAS.world, GENERAL_DUAS.forgive],
    related: [{ href: "/monthly-guidance?month=12", label: L("Dhul Hijjah guidance", "Zul Hijjah ki rehnumai") }, { href: "/charity", label: L("Charity", "Sadqa") }, { href: "/adhkar", label: L("Dhikr", "Zikr") }],
    review: L("Confirm the guidance on hair and nails for sacrifice according to each school.", "Qurbani ke liye baal/nakhun ki rehnumai ko har fiqh ke mutabiq tasdeeq karwayein."),
  },
  {
    id: "arafah", glyph: "⛰️", arabic: "يَوْم عَرَفَة", kind: "day", schedule: { type: "hijri", month: 12, day: 9 }, emphasis: "day", month: 12, status: "established",
    title: L("Day of Arafah (9 Dhul Hijjah)", "Youm-e-Arafah (9 Zul Hijjah)"),
    tagline: L("The great day of standing at Arafah; those not on Hajj are encouraged to fast.", "Arafah mein wuqoof ka azeem din; jo Hajj par nahin unhein roza rakhne ki targheeb hai."),
    about: L("The Day of Arafah is the heart of Hajj. For those not performing Hajj, fasting it is recommended, and the sources describe it as expiating the sins of the year before and the year after.", "Youm-e-Arafah Hajj ki rooh hai. Jo Hajj nahin kar rahe unke liye roza rakhna mustahab hai, aur maakhaz ke mutabiq yeh guzishta aur aainda saal ke gunahon ka kaffara hai."),
    dateNote: L("It is the 9th of Dhul Hijjah, the day pilgrims stand at Arafah in Saudi Arabia. Regions that start the month a day later may fast on their own 9th; scholars discuss which to follow.", "Yeh 9 Zul Hijjah hai, jis din hujjaj Saudi Arab mein Arafah mein thehrte hain. Jo ilaqe mahina ek din baad shuru karte hain woh apni 9 tareekh ko roza rakh sakte hain; kis ki pairwi ho is par ulama ki baat hai."),
    avoid: L("Pilgrims at Arafah do not fast it. No special prayer count is established for the day.", "Arafah mein mojood hujjaj is din roza nahin rakhte. Is din ke liye namaz ki koi khaas tadaad saabit nahin."),
    reflection: L("What would you ask Allah if this were your only chance to ask?", "Agar yeh maangne ka akhri mauqa hota to aap Allah se kya maangte?"),
    established: [],
    entries: ["dh-arafah"], duas: [GENERAL_DUAS.world, GENERAL_DUAS.forgive],
    related: [{ href: "/duas", label: L("Du'as", "Duain") }, { href: "/fasting", label: L("Log your fast", "Roza darj karein") }],
    review: L("Confirm the guidance for regions whose 9th differs from Saudi Arabia's.", "Un ilaqon ke liye rehnumai ki tasdeeq karwayein jin ki 9 tareekh Saudi se mukhtalif ho."),
  },
  {
    id: "eid-al-adha", glyph: "🐑", arabic: "عِيد الأَضْحَى", kind: "day", schedule: { type: "hijri", month: 12, day: 10 }, emphasis: "day", month: 12, status: "established",
    title: L("Eid al-Adha (10 Dhul Hijjah)", "Eid ul Azha (10 Zul Hijjah)"),
    tagline: L("The day of sacrifice, remembering Ibrahim's ﷺ obedience.", "Qurbani ka din, Hazrat Ibrahim ke ita'at ki yaad."),
    about: L("Eid al-Adha follows the Day of Arafah. Muslims pray the Eid prayer and those who are able offer the sacrifice, sharing the meat with family and the poor.", "Eid ul Azha Youm-e-Arafah ke baad aati hai. Musalman Eid ki namaz parhte hain aur jo istitaat rakhte hain qurbani karte hain, gosht rishtedaron aur ghareebon mein baant te hain."),
    dateNote: L("Follows 9 Dhul Hijjah. Some regions celebrate a day after Saudi Arabia.", "9 Zul Hijjah ke baad aati hai. Kuch ilaqe Saudi Arab se ek din baad manate hain."),
    avoid: L("Do not fast on Eid day.", "Eid ke din roza na rakhein."),
    reflection: L("What is one thing you love that you could share more generously?", "Aisi kaunsi pasandeeda cheez hai jo aap zyada khule dil se baant sakte hain?"),
    established: [], entries: ["dh-adha"], duas: [GENERAL_DUAS.prayer, GENERAL_DUAS.family],
    related: [{ href: "/stories/ibrahim", label: L("Story of Ibrahim ﷺ", "Hazrat Ibrahim ka qissa") }, { href: "/charity", label: L("Charity", "Sadqa") }],
    review: L("Confirm qurbani rulings against the school your users follow.", "Qurbani ke masail apne fiqh ke mutabiq tasdeeq karwayein."),
  },
  {
    id: "tashreeq", glyph: "🍽️", arabic: "أَيَّام التَّشْرِيق", kind: "season", schedule: { type: "hijri", month: 12, day: 11, toDay: 13 }, emphasis: "day", month: 12, status: "established",
    title: L("Days of Tashreeq (11–13 Dhul Hijjah)", "Ayyam-e-Tashreeq (11–13 Zul Hijjah)"),
    tagline: L("Days of eating, drinking and remembering Allah.", "Khane peene aur Allah ko yaad karne ke din."),
    about: L("The three days after Eid al-Adha are days of eating, drinking and remembrance of Allah, in which fasting is not done except in specific cases.", "Eid ul Azha ke baad ke teen din khane peene aur Allah ke zikr ke din hain, jin mein roza nahin rakha jaata siwaye makhsoos soorat ke."),
    dateNote: L("Follows your region's Eid al-Adha date.", "Aap ke ilaqe ki Eid ul Azha ki tareekh ke mutabiq."),
    avoid: L("Do not treat these as ordinary fasting days.", "Inhein aam nafli roze ke din na samjhein."),
    reflection: L("Share a meal with someone who would otherwise eat alone.", "Kisi aise shakhs ke saath khana khayein jo warna akela khata."),
    established: [], entries: ["dh-tashriq"], duas: [GENERAL_DUAS.world],
    related: [{ href: "/adhkar", label: L("Dhikr", "Zikr") }],
    review: L("Confirm the exceptions to the fasting prohibition.", "Roze ki mumaniat ke istisnaat ki tasdeeq karwayein."),
  },
  {
    id: "white-days", glyph: "🌕", arabic: "الأَيَّام البِيض", kind: "season", schedule: { type: "hijri", month: "every", day: 13, toDay: 15 }, emphasis: "day", month: 1, status: "established",
    title: L("The white days (13th–15th, every month)", "Ayyam-e-Beez (har mahine 13–15)"),
    tagline: L("Three voluntary fasts around the full moon, every month.", "Har mahine poore chaand ke gird teen nafli roze."),
    about: L("The Prophet ﷺ advised fasting the 13th, 14th and 15th of the lunar month. Because they come every month, they are an easy habit to keep year-round.", "Nabi ﷺ ne chaandi mahine ki 13, 14 aur 15 ko roza rakhne ki nasihat farmayi. Chunke yeh har mahine aate hain, is liye saal bhar nibhana aasan hai."),
    dateNote: L("These follow your Hijri date. In Dhul Hijjah the 13th is a day of Tashreeq, so the practice skips it.", "Yeh aap ki Hijri tareekh ke tabey hain. Zul Hijjah mein 13 tareekh ayyam-e-tashreeq mein aati hai, is liye us din roza nahin rakha jaata."),
    avoid: L("In Dhul Hijjah skip the 13th, a day of Tashreeq. Do not confuse these monthly fasts with claims about a special rite on the 15th of Sha'ban alone.", "Zul Hijjah mein 13 tareekh (ayyam-e-tashreeq) ko roza na rakhein. In mahana rozon ko sirf 15 Shaban ki kisi khaas rasm ke dawon se na milayein."),
    reflection: L("A small steady habit beats a big occasional one. Can you keep this one?", "Chhoti musalsal aadat bari kabhi kabhi ki aadat se behtar hai. Kya aap yeh nibha sakte hain?"),
    established: [], entries: ["all-bid"], duas: [GENERAL_DUAS.steadfast],
    related: [{ href: "/fasting", label: L("Fasting log", "Roza register") }, { href: "/daily-goals", label: L("Make it a goal", "Isey hadaf banayein") }],
    review: L("Low risk; confirm the Dhul Hijjah exception.", "Kam khatra; Zul Hijjah ke istisna ki tasdeeq karwayein."),
  },
  {
    id: "jumuah", glyph: "🕌", arabic: "يَوْم الجُمُعَة", kind: "weekly", schedule: { type: "weekly", weekdays: [5] }, emphasis: "both", month: 1, status: "established",
    title: L("Jumu'ah (Friday)", "Jumu'a (Juma)"),
    tagline: L("The weekly day of congregation, and the best of days.", "Haftawar ijtima ka din, aur behtareen din."),
    about: L("Friday is the day of the congregational prayer. The sources describe it as among the best of days, with an hour in which a praying Muslim's request is answered. The Islamic Friday begins at Thursday sunset.", "Jumu'a congregation ki namaz ka din hai. Maakhaz ise behtareen dinon mein shumar karte hain, jis mein ek aisi ghari hai jis mein namaz parhne wale musalman ki dua qubool hoti hai. Islami Jumu'a jumeraat ke ghuroob se shuru hota hai."),
    dateNote: L("Weekly and fixed by the calendar week, so there is no moon-sighting difference.", "Haftawar aur calendar ke hafte se tay, is liye chaand ka koi ikhtilaf nahin."),
    avoid: L("Some scholars recommend reciting Surah al-Kahf on Friday, based on narrations they grade as acceptable; others grade them weak. This app does not present it as established, so check with your own scholar.", "Kuch ulama Jumu'a ko Surah Kahf parhne ki targheeb dete hain un riwayaat ki bina par jinhein woh qabil-e-qubool kehte hain; doosre unhein zaeef kehte hain. Yeh app isey saabit shuda nahin batata, is liye apne alim se poochh lein."),
    reflection: L("What would make this Friday a real pause in your week?", "Is Jumu'a ko apne hafte ka haqeeqi thehraoo kya bana sakta hai?"),
    established: [{ text: L("Attend the Friday prayer and make du'a, hoping for the hour of acceptance.", "Jumu'a ki namaz mein shirkat karein aur dua maangein, qubuliyat ki ghari ki ummeed rakhte hue."), sources: [q(62, 9, 10), h("bukhari", 935)] }],
    entries: ["jum-best"], duas: [GENERAL_DUAS.world, GENERAL_DUAS.family],
    related: [{ href: "/namaz", label: L("Prayer tracker", "Namaz tracker") }, { href: "/duas", label: L("Du'as", "Duain") }],
    review: L("Confirm grading note on Abu Dawud 1047 (the dataset shows disagreement).", "Abu Dawud 1047 ke darje ke note ki tasdeeq karwayein (dataset mein ikhtilaf hai)."),
  },
  {
    id: "mon-thu-fast", glyph: "📅", kind: "weekly", schedule: { type: "weekly", weekdays: [1, 4] }, emphasis: "day", month: 1, status: "established",
    title: L("Monday and Thursday fasts", "Peer aur Jumeraat ke roze"),
    tagline: L("A weekly voluntary fast the Prophet ﷺ kept.", "Haftawar nafli roza jo Nabi ﷺ rakhte thay."),
    about: L("He ﷺ said deeds are presented on Mondays and Thursdays and that he liked his deeds presented while he was fasting.", "Aap ﷺ ne farmaya ke peer aur jumeraat ko aamaal pesh hote hain aur mujhe pasand hai ke mere aamaal roze ki haalat mein pesh hon."),
    dateNote: L("Fixed weekdays; no moon-sighting difference.", "Muqarrar hafte ke din; chaand ka koi ikhtilaf nahin."),
    avoid: L("This is a voluntary habit, not an obligation.", "Yeh nafli aadat hai, farz nahin."),
    reflection: L("Which of the two days could you keep for a month?", "In dono mein se kaunsa din aap ek mahine tak nibha sakte hain?"),
    established: [], entries: ["all-mon-thu"], duas: [GENERAL_DUAS.steadfast],
    related: [{ href: "/fasting", label: L("Fasting log", "Roza register") }],
    review: L("Low risk.", "Kam khatra."),
  },
];

export const occasionById = (id: string): Occasion | undefined => OCCASIONS.find((o) => o.id === id);
