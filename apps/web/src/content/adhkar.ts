/**
 * Everyday adhkar. Quranic items carry only a `quran` pointer (surah + ayah range): the Arabic
 * is fetched from the Quran data source at runtime and never typed here. Non-Quranic items are
 * hadith du'as with their collection reference. English is a paraphrase; transliteration is
 * approximate. Have a scholar review before publishing.
 */
export type Period = "morning" | "evening" | "after_prayer" | "sleep";

export interface Dhikr {
  id: string;
  periods: Period[];
  count: number;
  title: string;
  arabic?: string;                  // hadith du'as only
  quran?: { surah: number; from: number; to: number }[]; // Arabic loaded from the Quran source
  transliteration?: string;
  translation: string;
  reference: string;
  grading: string;
  /** separate Arabic wording when morning and evening differ */
  eveningArabic?: string; eveningTransliteration?: string;
}

export const PERIODS: { key: Period; label: string; hint: string }[] = [
  { key: "morning", label: "Morning", hint: "After Fajr until the sun is high" },
  { key: "evening", label: "Evening", hint: "After Asr until Maghrib" },
  { key: "after_prayer", label: "After prayer", hint: "After each fard prayer" },
  { key: "sleep", label: "Sleep & waking", hint: "Before sleeping and on waking" },
];

export const ADHKAR: Dhikr[] = [
  { id: "kursi", periods: ["morning", "evening", "after_prayer", "sleep"], count: 1, title: "Ayat al-Kursi", quran: [{ surah: 2, from: 255, to: 255 }],
    translation: "Recited after each prayer, nothing stands between the reciter and Paradise but death. Recited at bedtime, a guardian from Allah stays with you and Shaytan cannot come near until morning. It is also a widely-practised morning and evening recitation.",
    reference: "Quran 2:255 · an-Nasa'i, Amal al-Yawm wal-Layla 100 (after prayer); Sahih al-Bukhari 2311 (bedtime)", grading: "Sahih (as graded by al-Albani)" },
  { id: "quls", periods: ["morning", "evening", "sleep"], count: 3, title: "Al-Ikhlas, Al-Falaq, An-Nas", quran: [{ surah: 112, from: 1, to: 4 }, { surah: 113, from: 1, to: 5 }, { surah: 114, from: 1, to: 6 }],
    translation: "Recite each three times in the morning and evening and it will suffice you against everything. At bedtime, recite them into your cupped hands, blow, and wipe over your body.",
    reference: "Quran 112–114 · Sunan Abi Dawud 5082; Jami at-Tirmidhi 3575 · Sahih al-Bukhari 5017", grading: "Hasan / Sahih" },
  { id: "sayyid", periods: ["morning", "evening"], count: 1, title: "Sayyid al-Istighfar (master of seeking forgiveness)",
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    transliteration: "Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana ʿabduka, wa ana ʿala ʿahdika wa waʿdika mastataʿtu, aʿudhu bika min sharri ma sanaʿtu, abu'u laka bi-niʿmatika ʿalayya, wa abu'u laka bi-dhanbi faghfir li, fa-innahu la yaghfirudh-dhunuba illa anta.",
    translation: "O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You. (Whoever says it with conviction by day and dies before evening is among the people of Paradise.)",
    reference: "Sahih al-Bukhari 6306", grading: "Sahih" },
  { id: "bismillah3", periods: ["morning", "evening"], count: 3, title: "Protection from harm",
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration: "Bismillahi alladhi la yadurru maʿa ismihi shay'un fil-ardi wa la fis-sama'i wa huwas-samiʿul-ʿalim.",
    translation: "In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing.",
    reference: "Sunan Abi Dawud 5088; Jami at-Tirmidhi 3388", grading: "Sahih (al-Albani)" },
  { id: "rabban", periods: ["morning", "evening"], count: 3, title: "Contentment with Allah, Islam and the Prophet ﷺ",
    arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",
    transliteration: "Radiytu billahi rabban, wa bil-islami dinan, wa bi-Muhammadin nabiyya.",
    translation: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet. (It is a right upon Allah to please whoever says this three times morning and evening.)",
    reference: "Sunan Abi Dawud 5072; Jami at-Tirmidhi 3389", grading: "Hasan" },
  { id: "asbahna", periods: ["morning", "evening"], count: 1, title: "Starting the day / evening in Allah's care",
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    transliteration: "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.",
    eveningArabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    eveningTransliteration: "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.",
    translation: "O Allah, by You we reach the morning and by You we reach the evening; by You we live and by You we die, and to You is the resurrection (evening: …and to You is the final return).",
    reference: "Jami at-Tirmidhi 3391", grading: "Hasan" },
  { id: "tasbih100", periods: ["morning", "evening"], count: 100, title: "SubhanAllahi wa bihamdihi",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdih.",
    translation: "Glory and praise be to Allah. Whoever says it 100 times in the morning and evening, none will come on the Day of Resurrection with anything better, except one who said the same or more. His sins are forgiven even if they were like the foam of the sea.",
    reference: "Sahih Muslim 2692; Sahih al-Bukhari 6405", grading: "Sahih" },
  { id: "tahlil", periods: ["morning"], count: 10, title: "La ilaha illallah wahdahu (tahlil)",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ʿala kulli shay'in qadir.",
    translation: "None has the right to be worshipped but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things. (Whoever says it 100 times in a day gets the reward of freeing ten slaves, has 100 good deeds written and 100 sins erased, and is protected from Shaytan until evening. Ten times is also reported.)",
    reference: "Sahih al-Bukhari 3293; Sahih Muslim 2691", grading: "Sahih" },
  { id: "kalimat", periods: ["evening"], count: 3, title: "Seeking refuge in Allah's perfect words",
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration: "Aʿudhu bi-kalimatillahit-tammati min sharri ma khalaq.",
    translation: "I seek refuge in the perfect words of Allah from the evil of what He has created. (Whoever says it three times in the evening, no harm will come to him that night.)",
    reference: "Sahih Muslim 2709; Jami at-Tirmidhi 3604", grading: "Sahih" },

  /* After prayer */
  { id: "istighfar3", periods: ["after_prayer"], count: 3, title: "Seek forgiveness, then ask for peace",
    arabic: "أَسْتَغْفِرُ اللَّهَ (×3)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration: "Astaghfirullah (×3). Allahumma antas-salam, wa minkas-salam, tabarakta ya dhal-jalali wal-ikram.",
    translation: "I seek Allah's forgiveness. O Allah, You are Peace and from You comes peace; blessed are You, O Possessor of majesty and honour.",
    reference: "Sahih Muslim 591", grading: "Sahih" },
  { id: "subhanallah33", periods: ["after_prayer"], count: 33, title: "SubhanAllah",
    arabic: "سُبْحَانَ اللَّهِ", transliteration: "SubhanAllah",
    translation: "Glory be to Allah — 33 times after every prayer.",
    reference: "Sahih Muslim 597; Sahih al-Bukhari 843", grading: "Sahih" },
  { id: "alhamdulillah33", periods: ["after_prayer"], count: 33, title: "Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ", transliteration: "Alhamdulillah",
    translation: "All praise is for Allah — 33 times.",
    reference: "Sahih Muslim 597; Sahih al-Bukhari 843", grading: "Sahih" },
  { id: "allahuakbar34", periods: ["after_prayer"], count: 34, title: "Allahu Akbar",
    arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu Akbar",
    translation: "Allah is the Greatest — 34 times (completing 100). Sins are forgiven even if like the foam of the sea.",
    reference: "Sahih Muslim 597", grading: "Sahih" },

  /* Sleep & waking */
  { id: "sleep-name", periods: ["sleep"], count: 1, title: "Before sleeping",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", transliteration: "Bismika Allahumma amutu wa ahya.",
    translation: "In Your name, O Allah, I die and I live.",
    reference: "Sahih al-Bukhari 6324", grading: "Sahih" },
  { id: "wake", periods: ["sleep"], count: 1, title: "On waking",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", transliteration: "Alhamdu lillahil-ladhi ahyana baʿda ma amatana wa ilayhin-nushur.",
    translation: "All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection.",
    reference: "Sahih al-Bukhari 6312", grading: "Sahih" },
];

export const adhkarFor = (p: Period) => ADHKAR.filter((d) => d.periods.includes(p));
/** Storage key for the per-day counter (reuses the synced dhikr_sessions table). */
export const counterKey = (p: Period, id: string) => `adhkar:${p}:${id}`;
