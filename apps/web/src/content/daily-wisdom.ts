/**
 * Daily motivation. Every hadith below was checked against the open hadith-api dataset (Sahih al-Bukhari numbers);
 * the English is a short faithful rendering, not a verbatim translation, and the Roman Urdu is a draft for native review.
 * Quran entries store NO Arabic or translation: they are references loaded by <QuranPassage> from the Quran data source.
 */
export type Wisdom =
  | { kind: "hadith"; id: string; en: string; ur: string; ref: string; theme: string }
  | { kind: "quran"; id: string; surah: number; from: number; to: number; theme: string };

export const WISDOM: Wisdom[] = [
  { kind: "hadith", id: "b1", theme: "Intention", en: "Deeds are judged by intentions, and each person gets what they intended.", ur: "Aamaal ka daromadar niyyaton par hai, aur har shakhs ko wahi milta hai jis ki us ne niyyat ki.", ref: "Sahih al-Bukhari 1" },
  { kind: "quran", id: "q94", theme: "Hope", surah: 94, from: 5, to: 6 },
  { kind: "hadith", id: "b6464", theme: "Consistency", en: "The deed most beloved to Allah is the most regular one, even if it is small.", ur: "Allah ko sab se pasandeeda amal woh hai jo hamesha kiya jaye, chahe thora hi ho.", ref: "Sahih al-Bukhari 6464" },
  { kind: "hadith", id: "b13", theme: "Brotherhood", en: "None of you truly believes until he wishes for his brother what he wishes for himself.", ur: "Tum mein se koi us waqt tak momin nahin jab tak apne bhai ke liye wohi pasand na kare jo apne liye karta hai.", ref: "Sahih al-Bukhari 13" },
  { kind: "quran", id: "q13", theme: "Peace of heart", surah: 13, from: 28, to: 28 },
  { kind: "hadith", id: "b6114", theme: "Self-control", en: "The strong one is not the one who overpowers others, but the one who controls himself in anger.", ur: "Mazboot woh nahin jo dusron ko pachhaar de, balkay woh hai jo ghusse mein apne aap par qaboo rakhe.", ref: "Sahih al-Bukhari 6114" },
  { kind: "hadith", id: "b6412", theme: "Time", en: "Two blessings many people lose: health and free time.", ur: "Do naimatein hain jin mein bohat se log ghaflat karte hain: sehat aur faraghat.", ref: "Sahih al-Bukhari 6412" },
  { kind: "quran", id: "q65", theme: "Trust in Allah", surah: 65, from: 2, to: 3 },
  { kind: "hadith", id: "b5027", theme: "Learning", en: "The best among you are those who learn the Quran and teach it.", ur: "Tum mein behtareen woh hai jo Quran seekhe aur sikhaye.", ref: "Sahih al-Bukhari 5027" },
  { kind: "hadith", id: "b69", theme: "Ease", en: "Make things easy and do not make them hard; give good news and do not drive people away.", ur: "Aasani karo, mushkil mat daalo; khushkhabri do, nafrat mat phelao.", ref: "Sahih al-Bukhari 69" },
  { kind: "quran", id: "q2-152", theme: "Remembrance", surah: 2, from: 152, to: 152 },
  { kind: "hadith", id: "b3559", theme: "Character", en: "The best among you are those with the best character.", ur: "Tum mein behtareen woh hai jis ka akhlaq sab se acha ho.", ref: "Sahih al-Bukhari 3559" },
  { kind: "hadith", id: "b6021", theme: "Kindness", en: "Enjoining all that is good is a form of sadaqah (charity).", ur: "Har neki ka hukm dena sadqa hai.", ref: "Sahih al-Bukhari 6021" },
  { kind: "quran", id: "q39", theme: "Mercy", surah: 39, from: 53, to: 53 },
  { kind: "hadith", id: "b3194", theme: "Mercy", en: "Allah wrote: My mercy overpowers My anger.", ur: "Allah ne likha: Meri rehmat mere ghusse par ghalib hai.", ref: "Sahih al-Bukhari 3194" },
  { kind: "hadith", id: "b6446", theme: "Contentment", en: "True wealth is not having many possessions, but a heart that feels content.", ur: "Asal daulat maal ki kasrat nahin, balkay dil ka ghani hona hai.", ref: "Sahih al-Bukhari 6446" },
  { kind: "quran", id: "q2-153", theme: "Patience", surah: 2, from: 153, to: 153 },
  { kind: "hadith", id: "b6406", theme: "Dhikr", en: "Two phrases are light on the tongue, heavy on the scale, and dear to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.", ur: "Do kalimay zabaan par halke, meezan mein bhaari aur Rehman ko pyaare hain: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.", ref: "Sahih al-Bukhari 6406" },
  { kind: "hadith", id: "b6416", theme: "Detachment", en: "Be in this world as if you were a stranger or a traveller.", ur: "Dunya mein aise raho jaise pardesi ya musafir ho.", ref: "Sahih al-Bukhari 6416" },
  { kind: "quran", id: "q3-139", theme: "Resilience", surah: 3, from: 139, to: 139 },
  { kind: "hadith", id: "b1469", theme: "Patience", en: "Whoever tries to be patient, Allah will make him patient; no one is given a better gift than patience.", ur: "Jo sabr karne ki koshish kare Allah use sabr ata farmata hai; sabr se behtar ataa kisi ko nahin mili.", ref: "Sahih al-Bukhari 1469" },
  { kind: "hadith", id: "b6064", theme: "Good opinion", en: "Beware of suspicion, for suspicion is the worst of false speech; do not spy on one another or envy one another.", ur: "Bad-gumani se bacho, kyunke yeh sab se jhoothi baat hai; jasoosi na karo aur hasad na karo.", ref: "Sahih al-Bukhari 6064" },
];

/** One quote per civil day, the same for every device. */
export function wisdomForDay(d: Date, offset = 0): Wisdom {
  const start = Date.UTC(d.getFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86_400_000);
  return WISDOM[(((day + offset) % WISDOM.length) + WISDOM.length) % WISDOM.length];
}
