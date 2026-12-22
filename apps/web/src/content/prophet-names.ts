import type { Localized } from "@/i18n";
import type { QRef } from "./prophet-types";
import { PROPHETS } from "./prophets";
import { UR_STORIES } from "./prophets-ur";
import type { QuizQ } from "./quiz-types";
import { shuffle } from "@/lib/srs";

/**
 * The prophets named in the Quran, for the learning hub at /stories/learn.
 *
 * Everything here is DERIVED from the existing stories (src/content/prophets*.ts): ids, order, the Arabic
 * name (a plain name, never Quranic text), Quran references and lessons. Nothing religious is added here.
 * Wording rule: these are the 25 prophets commonly identified by name in the Quran and traditionally studied
 * together — the Quran itself says other messengers were sent whose stories were not related (40:78).
 * Meanings of names are not shown: the lexical meaning of most of these names is debated.
 */
export interface ProphetName {
  id: string;
  /** 1-based, same order as the existing stories */
  order: number;
  /** English display name, e.g. "Nuh (Noah)" */
  en: string;
  /** Roman Urdu (Latin letters only) */
  urLatn: string;
  /** Plain name in Arabic script, as in the existing story data */
  arabic: string;
  /** /stories/<storyId> */
  storyId: string;
  title: Localized<string>;
  hook: Localized<string>;
  /** The morals already written for the story, in each language */
  lessons: Localized<string[]>;
  /** Passages that tell the story in the Quran (from the story's `readings`) */
  refs: (QRef & { note: Localized<string> })[];
  /** Whether a meaning of the name is shown. False by default: meanings are not established with certainty. */
  meaningAttested: false;
}

/** Common Pakistani Roman Urdu spellings. Latin letters only (tests check there is no Arabic script). */
export const UR_NAMES: Record<string, string> = {
  adam: "Adam", idris: "Idrees", nuh: "Nooh", hud: "Hood", salih: "Saleh", ibrahim: "Ibraheem", lut: "Loot",
  ismail: "Ismaeel", ishaq: "Ishaq", yaqub: "Yaqoob", yusuf: "Yousuf", ayyub: "Ayyoob", shuaib: "Shoaib",
  musa: "Moosa", harun: "Haroon", dhulkifl: "Zulkifl", dawud: "Dawood", sulayman: "Sulaiman", ilyas: "Ilyas",
  alyasa: "Al-Yasa", yunus: "Younus", zakariyya: "Zakariya", yahya: "Yahya", isa: "Eesa", muhammad: "Muhammad (SAW)",
};

/** Messengers not named to us: "among them are those whose stories We have not related to you". */
export const UNNAMED_MESSENGERS_REF: QRef = { surah: 40, from: 78, to: 78 };

export const PROPHET_NAMES: ProphetName[] = PROPHETS.map((p, i) => {
  const u = UR_STORIES[p.id];
  return {
    id: p.id,
    order: i + 1,
    en: p.name,
    urLatn: UR_NAMES[p.id] ?? p.name,
    arabic: p.arabic,
    storyId: p.id,
    title: { en: p.title, "ur-Latn": u?.title },
    hook: { en: p.hook, "ur-Latn": u?.hook },
    lessons: { en: p.morals, "ur-Latn": u?.morals },
    refs: p.readings.map((r, j) => ({ surah: r.surah, from: r.from, to: r.to, note: { en: r.note, "ur-Latn": u?.readingNotes[j] } })),
    meaningAttested: false,
  };
});

export const prophetName = (id: string) => PROPHET_NAMES.find((p) => p.id === id);
export const refLabel = (r: QRef) => `${r.surah}:${r.from}${r.to > r.from ? `–${r.to}` : ""}`;

/** Lower-case, strip apostrophes/hyphens/diacritics and unify common Arabic letter variants for searching. */
export function normalizeSearch(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ًͯ-ٰٟ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .replace(/['’ʿʾ`\-()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
/** Matches English, Roman Urdu or Arabic name (and id), ignoring apostrophes, case and short vowels. */
export function matchesProphet(p: ProphetName, query: string): boolean {
  const q = normalizeSearch(query);
  if (!q) return true;
  return [p.en, p.urLatn, p.arabic, p.id].some((s) => normalizeSearch(s).includes(q));
}

/** Whole days since 1970-01-01 for a local YYYY-MM-DD key (stable on server and client). */
export const dayNumber = (dayKey: string) => Math.floor(Date.parse(dayKey + "T00:00:00Z") / 86_400_000);

/** "Learn a prophet today": deterministic rotation through the list in story order. */
export function prophetOfDay(dayKey: string): ProphetName {
  const n = dayNumber(dayKey);
  const len = PROPHET_NAMES.length;
  return PROPHET_NAMES[((Number.isFinite(n) ? n : 0) % len + len) % len];
}
/** First prophet (in story order) not yet learned, or undefined when all are learned. */
export const nextUnlearned = (learned: ReadonlySet<string>) => PROPHET_NAMES.find((p) => !learned.has(p.id));

// ---------------------------------------------------------------------------------------------------------------
// Quiz. Every answer is checked against the cited ayah (Saheeh International translation, alquran.cloud).
// Prophet options are generated from PROPHET_NAMES so both languages always have the same options in the same order.

export type ProphetQuizQ = QuizQ & { prophetId: string };

const nameOpts = (ids: string[]): Localized<string[]> => ({
  en: ids.map((id) => prophetName(id)?.en ?? id),
  "ur-Latn": ids.map((id) => prophetName(id)?.urLatn ?? id),
});
function q(id: string, prophetId: string, en: string, ur: string, opts: string[], expEn: string, expUr: string, source: string): ProphetQuizQ {
  const answer = opts.indexOf(prophetId);
  return { id, prophetId, q: { en, "ur-Latn": ur }, options: nameOpts(opts), answer, explanation: { en: expEn, "ur-Latn": expUr }, source };
}
function custom(id: string, prophetId: string, en: string, ur: string, optsEn: string[], optsUr: string[], answer: number, expEn: string, expUr: string, source: string): ProphetQuizQ {
  return { id, prophetId, q: { en, "ur-Latn": ur }, options: { en: optsEn, "ur-Latn": optsUr }, answer, explanation: { en: expEn, "ur-Latn": expUr }, source };
}

export const PROPHET_QUIZ: ProphetQuizQ[] = [
  q("ark", "nuh", "Which prophet was told to build the ship (the ark) under Allah's watch?", "Kis Nabi ko Allah ki nigrani mein kashti banane ka hukm diya gaya?",
    ["ibrahim", "nuh", "musa", "yunus"], "Allah told Nuh: \"Construct the ship under Our observation and Our inspiration.\"", "Allah ne Hazrat Nooh se farmaya ke hamari nigrani aur hamari wahi ke mutabiq kashti banao.", "Quran 11:37"),
  q("fire", "ibrahim", "For which prophet was the fire made \"coolness and safety\"?", "Kis Nabi ke liye aag ko \"thandak aur salamati\" bana diya gaya?",
    ["ibrahim", "lut", "ismail", "salih"], "Allah said, \"O fire, be coolness and safety upon Ibrahim.\"", "Allah ne farmaya: \"Aye aag, Ibraheem par thandi aur salamati wali ho ja.\"", "Quran 21:69"),
  q("fish", "yunus", "Which prophet was swallowed by a great fish?", "Kis Nabi ko ek bari machhli ne nigal liya tha?",
    ["nuh", "ayyub", "yunus", "ilyas"], "\"Then the fish swallowed him, while he was blameworthy.\" He is also called \"the man of the fish\" (21:87).", "\"Phir machhli ne unhein nigal liya.\" Unhein \"machhli wale\" bhi kaha gaya hai (21:87).", "Quran 37:142"),
  q("zabur", "dawud", "To which prophet did Allah give the Zabur (the Psalms)?", "Allah ne Zaboor kis Nabi ko ata farmai?",
    ["sulayman", "musa", "isa", "dawud"], "\"And to Dawud We gave the Zabur\" — stated in two places in the Quran.", "\"Aur Dawood ko hum ne Zaboor di\" — yeh baat Quran mein do jagah aayi hai.", "Quran 4:163; 17:55"),
  q("birds", "sulayman", "Which prophet said, \"We have been taught the language of birds\"?", "Kis Nabi ne kaha: \"Hamein parindon ki boli sikhai gayi hai\"?",
    ["dawud", "sulayman", "yusuf", "harun"], "Sulayman inherited from Dawud and said that they had been taught the language of birds.", "Hazrat Sulaiman, Hazrat Dawood ke waaris bane aur farmaya ke hamein parindon ki boli sikhai gayi hai.", "Quran 27:16"),
  q("ant", "sulayman", "An ant warned the other ants so they would not be crushed by whose army?", "Ek cheonti ne baqi cheontiyon ko kis ke lashkar se kuchle jane se khabardar kiya?",
    ["musa", "dawud", "sulayman", "dhulkifl"], "The ant said, \"Enter your dwellings, so that Sulayman and his soldiers do not crush you without noticing.\"", "Cheonti ne kaha ke apne gharon mein chali jao, kahin Sulaiman aur un ka lashkar tumhein be-khabri mein kuchal na de.", "Quran 27:18"),
  q("cradle", "isa", "Which prophet spoke as a baby, saying \"I am the servant of Allah\"?", "Kis Nabi ne bachpan (gehware) mein kaha: \"Main Allah ka banda hoon\"?",
    ["yahya", "musa", "isa", "ismail"], "Pointing to the baby, Maryam was answered by Isa himself: \"Indeed, I am the servant of Allah. He has given me the Scripture and made me a prophet.\"", "Hazrat Eesa ne gehware mein farmaya: \"Main Allah ka banda hoon, us ne mujhe kitab di aur Nabi banaya.\"", "Quran 19:30"),
  q("maryam", "zakariyya", "Which prophet was Maryam's guardian and found provision with her in her prayer room?", "Kaun se Nabi Hazrat Maryam ke sarparast the aur unhein un ke hujre mein rizq milta dekhte the?",
    ["zakariyya", "yahya", "isa", "harun"], "Maryam was placed in the care of Zakariyya; every time he entered her prayer chamber he found provision with her.", "Hazrat Maryam ko Hazrat Zakariya ki kafalat mein diya gaya; jab bhi woh un ke hujre mein jate, un ke paas rizq paate.", "Quran 3:37"),
  q("newname", "yahya", "Which prophet was given a name that no one before him had been given?", "Kis Nabi ko aisa naam diya gaya jo un se pehle kisi ko nahin diya gaya tha?",
    ["isa", "yahya", "ishaq", "idris"], "Zakariyya was told of a boy named Yahya: \"We have not assigned to any before this name.\"", "Hazrat Zakariya ko Yahya naam ke bete ki khushkhabri di gayi: \"Is se pehle hum ne yeh naam kisi ko nahin diya.\"", "Quran 19:7"),
  q("stars", "yusuf", "Which prophet saw eleven stars, the sun and the moon prostrating to him in a dream?", "Kis Nabi ne khwab mein gyarah sitare, suraj aur chaand ko apne aage sajda karte dekha?",
    ["yaqub", "ibrahim", "yusuf", "sulayman"], "Yusuf told his father: \"I saw eleven stars and the sun and the moon; I saw them prostrating to me.\"", "Hazrat Yousuf ne apne walid se kaha ke main ne gyarah sitare aur suraj aur chaand ko apne aage sajda karte dekha.", "Quran 12:4"),
  q("grief", "yaqub", "Whose eyes turned white from grief over his son Yusuf?", "Kis ki aankhein apne bete Yousuf ke gham mein safaid ho gayi thin?",
    ["ishaq", "yaqub", "ibrahim", "zakariyya"], "Ya'qub said, \"Oh, my sorrow over Yusuf,\" and his eyes became white from grief.", "Hazrat Yaqoob ne kaha \"haaye Yousuf\", aur gham se un ki aankhein safaid ho gayin.", "Quran 12:84"),
  custom("ad", "hud", "To which people was the prophet Hud sent?", "Hazrat Hood kis qaum ki taraf bheje gaye?",
    ["Thamud", "'Ad", "Madyan", "The people of Lut"], ["Samood", "Aad", "Madyan", "Qaum-e-Loot"], 1,
    "\"And to 'Ad We sent their brother Hud.\"", "\"Aur Aad ki taraf un ke bhai Hood ko bheja.\"", "Quran 7:65"),
  q("camel", "salih", "Which prophet's people were given the she-camel of Allah as a sign?", "Kis Nabi ki qaum ko Allah ki ounthni nishani ke taur par di gayi?",
    ["hud", "shuaib", "salih", "lut"], "Salih told Thamud: \"This is the she-camel of Allah sent to you as a sign.\"", "Hazrat Saleh ne Samood se kaha: \"Yeh Allah ki ounthni tumhare liye nishani hai.\"", "Quran 7:73"),
  custom("thamud", "salih", "Which people was the prophet Salih sent to?", "Hazrat Saleh kis qaum ki taraf bheje gaye?",
    ["'Ad", "Madyan", "Thamud", "Pharaoh's people"], ["Aad", "Madyan", "Samood", "Firaun ki qaum"], 2,
    "\"And to Thamud We sent their brother Salih.\"", "\"Aur Samood ki taraf un ke bhai Saleh ko bheja.\"", "Quran 7:73"),
  q("measure", "shuaib", "Which prophet was sent to Madyan and told them not to decrease the measure and the scale?", "Kaun se Nabi Madyan bheje gaye aur unhon ne naap tol mein kami na karne ka kaha?",
    ["shuaib", "hud", "musa", "salih"], "\"And to Madyan their brother Shu'aib… Do not decrease from the measure and the scale.\"", "\"Aur Madyan ki taraf un ke bhai Shoaib ko… naap aur tol mein kami na karo.\"", "Quran 11:84"),
  q("tuwa", "musa", "Which prophet was told, \"Remove your sandals; you are in the sacred valley of Tuwa\"?", "Kis Nabi se kaha gaya: \"Apne jootay utaar do, tum muqaddas wadi Tuwa mein ho\"?",
    ["harun", "ibrahim", "musa", "ilyas"], "At the fire on the mountain, Musa was called: \"I am your Lord, so remove your sandals.\"", "Pahar par aag ke paas Hazrat Moosa ko pukara gaya: \"Main tumhara Rab hoon, apne jootay utaar do.\"", "Quran 20:12"),
  q("river", "musa", "Whose mother was inspired to put her baby in the river and not to fear or grieve?", "Kis ki walida ko ilham hua ke bachche ko darya mein daal dein aur na darein na gham karein?",
    ["isa", "musa", "yusuf", "ismail"], "Allah inspired the mother of Musa to cast him into the river, promising to return him to her.", "Allah ne Hazrat Moosa ki walida ko ilham kiya ke unhein darya mein daal dein, aur wada kiya ke unhein wapas lautayenge.", "Quran 28:7"),
  q("helper", "harun", "Whom did Musa ask Allah to appoint as a helper from his family?", "Hazrat Moosa ne apne ghar walon mein se kis ko madadgar banane ki dua ki?",
    ["yusuf", "dawud", "shuaib", "harun"], "Musa prayed: \"Appoint for me a minister from my family — Harun, my brother.\"", "Hazrat Moosa ne dua ki: \"Mere ghar walon mein se mera madadgar bana de — mere bhai Haroon ko.\"", "Quran 20:29–30"),
  q("jalut", "dawud", "Who killed Jalut (Goliath)?", "Jalut ko kis ne qatl kiya?",
    ["dawud", "sulayman", "musa", "harun"], "\"And Dawud killed Jalut, and Allah gave him the kingship and wisdom.\"", "\"Aur Dawood ne Jalut ko qatl kiya, aur Allah ne unhein badshahat aur hikmat di.\"", "Quran 2:251"),
  q("iron", "dawud", "For which prophet did Allah make iron soft, and make the mountains and birds repeat His praise with him?", "Kis Nabi ke liye Allah ne lohe ko naram kiya, aur paharon aur parindon ko un ke saath tasbeeh karne ka hukm diya?",
    ["sulayman", "nuh", "dawud", "ayyub"], "\"O mountains, repeat Our praises with him, and the birds as well.\" And We made iron pliable for him.", "\"Aye paharo, un ke saath tasbeeh karo, aur parindo tum bhi.\" Aur hum ne un ke liye loha naram kar diya.", "Quran 34:10"),
  q("staff", "sulayman", "Whose death was shown only by a creature eating his staff?", "Kis ki wafat ka pata sirf ek keeray ke un ki laathi khane se chala?",
    ["musa", "sulayman", "dawud", "ilyas"], "Nothing showed the jinn Sulayman's death except a creature of the earth eating his staff.", "Jinnat ko Hazrat Sulaiman ki wafat ka pata sirf zameen ke ek keeray ke laathi khane se chala.", "Quran 34:14"),
  q("kaaba", "ismail", "Who raised the foundations of the House (the Ka'bah) together with Ibrahim?", "Hazrat Ibraheem ke saath Khana Kaaba ki bunyadein kis ne uthayin?",
    ["ishaq", "lut", "ismail", "yaqub"], "\"When Ibrahim was raising the foundations of the House, and Isma'il…\"", "\"Jab Ibraheem aur Ismaeel Khana Kaaba ki bunyadein utha rahe the…\"", "Quran 2:127"),
  q("promise", "ismail", "Which prophet does the Quran describe as \"true to his promise\"?", "Quran ne kis Nabi ko \"wade ka sacha\" kaha hai?",
    ["ismail", "yusuf", "harun", "nuh"], "\"Mention in the Book Isma'il. Indeed, he was true to his promise, and he was a messenger and a prophet.\"", "\"Kitab mein Ismaeel ka zikr karo, beshak woh wade ke sache the, aur Rasool aur Nabi the.\"", "Quran 19:54"),
  q("highstation", "idris", "Which prophet was described as a man of truth whom Allah raised to a high station?", "Kis Nabi ko bahut sacha kaha gaya jinhein Allah ne buland maqam par uthaya?",
    ["adam", "idris", "dhulkifl", "alyasa"], "\"Mention in the Book Idris. Indeed, he was a man of truth and a prophet. And We raised him to a high station.\"", "\"Kitab mein Idrees ka zikr karo, beshak woh bahut sache Nabi the, aur hum ne unhein buland maqam par uthaya.\"", "Quran 19:56–57"),
  q("patient", "dhulkifl", "Which prophet is named with Isma'il and Idris as \"all of the patient\"?", "Kaun se Nabi Ismaeel aur Idrees ke saath \"sab sabr karne walon mein se\" bayan hue?",
    ["dhulkifl", "ilyas", "yahya", "lut"], "\"And Isma'il and Idris and Dhul-Kifl; all were of the patient.\"", "\"Aur Ismaeel aur Idrees aur Zulkifl; sab sabr karne walon mein se the.\"", "Quran 21:85"),
  q("baal", "ilyas", "Which prophet asked his people, \"Do you call upon Baal and leave the best of creators?\"", "Kis Nabi ne apni qaum se poocha: \"Kya tum Baal ko pukarte ho aur behtareen khaliq ko chhor dete ho?\"",
    ["hud", "ilyas", "salih", "shuaib"], "Ilyas was among the messengers, and asked his people this question.", "Hazrat Ilyas Rasoolon mein se the, aur unhon ne apni qaum se yeh sawal kiya.", "Quran 37:123–125"),
  q("preferred", "alyasa", "Which prophet is named with Isma'il, Yunus and Lut as \"preferred over the worlds\"?", "Kaun se Nabi Ismaeel, Younus aur Loot ke saath \"tamam jahanon par fazilat\" wale bayan hue?",
    ["ilyas", "dhulkifl", "idris", "alyasa"], "\"And Isma'il and Al-Yasa' and Yunus and Lut — and all of them We preferred over the worlds.\"", "\"Aur Ismaeel aur Al-Yasa aur Younus aur Loot — sab ko hum ne jahanon par fazilat di.\"", "Quran 6:86"),
  q("sarah", "ishaq", "Ibrahim's wife was given good news of which son?", "Hazrat Ibraheem ki ahliya ko kis bete ki khushkhabri di gayi?",
    ["ismail", "yaqub", "ishaq", "yusuf"], "\"Then We gave her good tidings of Ishaq, and after Ishaq, Ya'qub.\"", "\"Phir hum ne unhein Ishaq ki khushkhabri di, aur Ishaq ke baad Yaqoob ki.\"", "Quran 11:71"),
  q("spring", "ayyub", "Which prophet was told to strike the ground with his foot, and a cool spring appeared for him?", "Kis Nabi se kaha gaya ke zameen par paon maro, aur un ke liye thande paani ka chashma nikal aaya?",
    ["musa", "ismail", "ayyub", "yunus"], "Ayyub was told, \"Strike the ground with your foot; this is a cool bath and drink.\" Allah then said, \"We found him patient, an excellent servant.\"", "Hazrat Ayyoob se kaha gaya ke paon maro, yeh nahane aur peene ka thanda paani hai. Allah ne farmaya: \"Hum ne unhein sabr karne wala, behtareen banda paya.\"", "Quran 38:42–44"),
  q("immorality", "lut", "Which prophet warned his people about an indecency that no nation before them had committed?", "Kis Nabi ne apni qaum ko aisi behayai se roka jo un se pehle kisi qaum ne nahin ki thi?",
    ["lut", "shuaib", "hud", "nuh"], "Lut said to his people, \"Do you commit such immorality as no one has preceded you with from among the worlds?\"", "Hazrat Loot ne apni qaum se kaha: \"Kya tum aisi behayai karte ho jo tum se pehle duniya mein kisi ne nahin ki?\"", "Quran 7:80"),
  q("clay", "isa", "Which prophet made the form of a bird from clay, which became a bird by Allah's permission?", "Kis Nabi ne mitti se parinde ki shakal banai jo Allah ke hukm se parinda ban gayi?",
    ["sulayman", "adam", "isa", "dawud"], "Isa said: \"I design for you from clay the form of a bird, then I breathe into it and it becomes a bird by permission of Allah.\"", "Hazrat Eesa ne farmaya ke main mitti se parinde ki shakal banata hoon, phir us mein phoonkta hoon to woh Allah ke hukm se parinda ban jati hai.", "Quran 3:49"),
  q("names", "adam", "Which prophet did Allah teach \"the names — all of them\"?", "Allah ne kis Nabi ko \"tamam naam\" sikhaye?",
    ["idris", "adam", "nuh", "sulayman"], "\"And He taught Adam the names — all of them.\"", "\"Aur Allah ne Adam ko tamam naam sikha diye.\"", "Quran 2:31"),
  q("read", "muhammad", "To which prophet were the first words \"Read in the name of your Lord who created\" revealed?", "\"Parho apne Rab ke naam se jis ne paida kiya\" — yeh pehli wahi kis Nabi par nazil hui?",
    ["isa", "musa", "muhammad", "yahya"], "These were the first words revealed to the Prophet Muhammad ﷺ in the cave of Hira.", "Yeh Ghar-e-Hira mein Nabi Kareem Muhammad (SAW) par nazil hone wale pehle alfaz the.", "Quran 96:1"),
  q("cave", "muhammad", "Which prophet said to his companion in the cave, \"Do not grieve; indeed Allah is with us\"?", "Kis Nabi ne ghaar mein apne saathi se kaha: \"Gham na karo, beshak Allah hamare saath hai\"?",
    ["muhammad", "musa", "ibrahim", "yusuf"], "During the migration, the Prophet ﷺ said this to his companion in the cave.", "Hijrat ke dauran Nabi Kareem (SAW) ne ghaar mein apne saathi se yeh farmaya.", "Quran 9:40"),
  q("mercy", "muhammad", "Which prophet was sent \"as a mercy to the worlds\"?", "Kis Nabi ko \"tamam jahanon ke liye rehmat\" bana kar bheja gaya?",
    ["isa", "ibrahim", "nuh", "muhammad"], "\"And We have not sent you, [O Muhammad], except as a mercy to the worlds.\"", "\"Aur hum ne aap ko tamam jahanon ke liye rehmat hi bana kar bheja hai.\"", "Quran 21:107"),
];

/** Numeric seed from a YYYY-MM-DD key, so a day's quiz is the same on server, client and reload. */
export const daySeed = (dayKey: string) => { let h = 2166136261; for (const c of dayKey) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** Today's `n` questions, shuffled deterministically by date (avoids hydration mismatches). */
export const quizForDay = (dayKey: string, n = 10) => shuffle(PROPHET_QUIZ, daySeed(dayKey)).slice(0, n);
