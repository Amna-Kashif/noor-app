import type { QRef } from "./prophet-types";

/**
 * Du'as that appear in the Quran. Only references are stored here: the Arabic, transliteration and translations
 * are loaded from the Quran text source, never typed in this app. (Du'as from hadith are in the Adhkar section.)
 */
export interface DuaItem extends QRef { id: string; title: string; when: string; whenUr: string }
export interface DuaCollection { key: string; label: string; blurb: string; items: DuaItem[] }
const d = (surah: number, from: number, to: number, title: string, when: string, whenUr: string): DuaItem => ({ id: `${surah}:${from}${to > from ? `-${to}` : ""}`, surah, from, to, title, when, whenUr });

export const DUA_COLLECTIONS: DuaCollection[] = [
  { key: "dunya-akhirah", label: "This life & the next", blurb: "The most comprehensive prayers of the Quran.", items: [
    d(2, 201, 201, "Good in both worlds", "The du'a the Prophet ﷺ recited most often. Say it anytime, and at the Black Stone corner during tawaf.", "Nabi ﷺ sab se ziyada yehi dua parhte thay. Kisi bhi waqt parhein."),
    d(2, 286, 286, "Do not burden us beyond our strength", "For ease, forgiveness and mercy — the closing du'a of Surah al-Baqarah.", "Aasani, maghfirat aur rehmat ke liye — Surah Baqarah ki aakhri dua."),
    d(3, 191, 194, "The thinkers' prayer", "After reflecting on Allah's creation — for protection from the Fire and a place with the righteous.", "Allah ki takhleeq par ghaur karne ke baad — Jahannam se panah aur nekon ka saath mangne ke liye."),
    d(59, 10, 10, "For us and our brothers in faith", "To pray for forgiveness for yourself and every believer before you.", "Apne liye aur apne se pehle guzre hue mominon ke liye maghfirat mangne ke liye."),
    d(66, 8, 8, "Perfect our light", "For light on the Day of Judgement and forgiveness.", "Qayamat ke din noor aur maghfirat ke liye."),
  ] },
  { key: "forgiveness", label: "Forgiveness & repentance", blurb: "Words of the prophets and the righteous when they turned back to Allah.", items: [
    d(7, 23, 23, "Our Lord, we have wronged ourselves", "After a mistake — the du'a of Adam and Hawwa.", "Gunah ya ghalti ke baad — Hazrat Adam aur Hazrat Hawwa ki dua."),
    d(3, 16, 16, "Forgive us our sins", "For forgiveness and protection from the Fire, said by those who believe.", "Gunahon ki maafi aur aag se bachne ke liye — imaan walon ki dua."),
    d(3, 147, 147, "Forgive our excesses and make us firm", "When facing a struggle — for forgiveness and firm feet.", "Kisi azmaish mein — maafi aur saabit qadmi ke liye."),
    d(21, 87, 87, "There is no god but You, glory to You", "In distress — the du'a of Yunus in the darkness.", "Pareshani mein — Hazrat Yunus ki andheron mein ki gayi dua."),
    d(23, 118, 118, "Forgive and have mercy", "A short, complete plea: forgive, have mercy, You are the best of the merciful.", "Mukhtasar aur jaami dua — maaf farma, reham farma."),
    d(28, 16, 16, "I have wronged myself, so forgive me", "When you realise you made a mistake — the du'a of Musa.", "Jab ghalti ka ehsaas ho — Hazrat Musa ki dua."),
  ] },
  { key: "guidance", label: "Guidance & steadfastness", blurb: "Asking Allah to keep the heart on the straight path.", items: [
    d(1, 5, 7, "Guide us to the straight path", "Recited in every rak'ah of salah — the greatest du'a for guidance.", "Har rakat mein parhi jaati hai — hidayat ki sab se bari dua."),
    d(3, 8, 8, "Do not let our hearts deviate", "For a heart that stays firm after receiving guidance.", "Hidayat milne ke baad dil ke saabit rehne ke liye."),
    d(18, 10, 10, "Mercy from Yourself and right guidance", "When life becomes difficult and the way is unclear — the du'a of the youths in the cave.", "Jab raasta na soojhe — ghaar walay naujawanon ki dua."),
    d(60, 4, 5, "In You we trust", "When relying on Allah and asking not to be a trial for others.", "Allah par bharosa karte hue aur fitna se bachne ke liye."),
  ] },
  { key: "knowledge", label: "Knowledge & work", blurb: "For study, speech, work and gratitude.", items: [
    d(20, 114, 114, "My Lord, increase me in knowledge", "Before studying, an exam or a lesson.", "Parhai, imtihan ya sabaq se pehle."),
    d(20, 25, 28, "Expand my chest, ease my task", "Before a talk, a meeting or a difficult task — the du'a of Musa.", "Taqreer, meeting ya mushkil kaam se pehle — Hazrat Musa ki dua."),
    d(27, 19, 19, "Enable me to be grateful", "When Allah gives you a blessing — the du'a of Sulayman.", "Jab Allah koi naimat de — Hazrat Sulayman ki dua."),
    d(17, 80, 80, "A truthful entrance and a truthful exit", "Before a new step — a journey, a job, a move.", "Naye qadam se pehle — safar, naukri ya muntaqili."),
    d(28, 24, 24, "I am in need of whatever good You send", "When in need and unsure how help will come — Musa said this tired and hungry.", "Jab zaroorat ho aur madad ka raasta na ho — Hazrat Musa ki dua."),
  ] },
  { key: "family", label: "Family & parents", blurb: "For parents, spouse, children and home.", items: [
    d(17, 24, 24, "Have mercy on my parents", "For your parents, as they cared for you when you were small.", "Walidain ke liye, jaise unhon ne bachpan mein pala."),
    d(25, 74, 74, "Comfort of our eyes in our spouses and children", "For a righteous family and to lead others in good.", "Nek biwi bachon aur ghar ke liye."),
    d(46, 15, 15, "For gratitude and righteous descendants", "At maturity — for gratitude, good deeds, and a righteous family.", "Pukhta umar mein — shukr, nek amal aur nek aulad ke liye."),
    d(14, 40, 41, "Make me and my children keep up prayer", "For steadiness in salah in your family — the du'a of Ibrahim.", "Apne aur aulad ke namaz par qaim rehne ke liye — Hazrat Ibrahim ki dua."),
    d(3, 38, 38, "A good offspring from You", "To ask for righteous children — the du'a of Zakariyya.", "Nek aulad ke liye — Hazrat Zakariyya ki dua."),
    d(71, 28, 28, "Forgive me, my parents and the believers", "For forgiveness for yourself, your parents and your household.", "Apne, walidain aur ghar walon ke liye maghfirat."),
  ] },
  { key: "hardship", label: "Hardship & protection", blurb: "In illness, fear, injustice and anxiety.", items: [
    d(21, 83, 83, "Adversity has touched me", "In illness or loss — the du'a of Ayyub.", "Bimari ya nuqsan mein — Hazrat Ayyub ki dua."),
    d(7, 126, 126, "Pour upon us patience", "To ask for patience while being tested.", "Azmaish mein sabr mangne ke liye."),
    d(2, 250, 250, "Pour upon us patience and make our feet firm", "Before a challenge that seems too big.", "Aisi mushkil se pehle jo bohat bari lage."),
    d(23, 97, 98, "Refuge from the whispers of Shaytan", "When shaytan's whispers or anger trouble you.", "Shaitani waswason ya ghusse se panah ke liye."),
    d(25, 65, 66, "Turn away the punishment of Hell", "For protection from the Fire, said at night by the servants of the Most Merciful.", "Jahannam ke azab se bachne ke liye."),
    d(40, 7, 9, "The angels' prayer for the believers", "A reminder that angels carrying the Throne pray for believers' forgiveness.", "Arsh uthane wale farishte mominon ke liye maghfirat ki dua karte hain."),
  ] },
];
export const ALL_DUAS = DUA_COLLECTIONS.flatMap((c) => c.items);
