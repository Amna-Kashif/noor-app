import type { Localized } from "@/i18n";
import type { TafseerLesson } from "./lesson-types";
import type { QuizQ } from "./quiz-types";

/**
 * Editorial lessons (see lesson-types.ts). These are short, plain-language study notes written from the
 * plain meaning of each passage: NOT tafseer, NOT fatwa. No Arabic text lives here (it always comes from the
 * Quran source), no hadith claims, no historical back-stories and no rewards beyond what the passage says.
 */

const t = <T,>(en: T, ur: T): Localized<T> => ({ en, "ur-Latn": ur });

const quiz = (
  id: string,
  q: [string, string],
  options: [string[], string[]],
  answer: number,
  explanation: [string, string],
  source: string,
): QuizQ => ({ id: `q-${id}`, q: t(q[0], q[1]), options: t(options[0], options[1]), answer, explanation: t(explanation[0], explanation[1]), source });

export const LESSONS: TafseerLesson[] = [
  // ───────────── 1. Al-Fatiha ─────────────
  {
    id: "1-1", surah: 1, from: 1, to: 7,
    topics: ["dua", "tawheed", "guidance", "worship"],
    keywords: t(["fatiha", "opening", "straight path", "praise"], ["fatiha", "siraat-e-mustaqeem", "hamd", "hidayat"]),
    why: t(
      "Al-Fatiha is the opening of the Quran and is recited in every unit of prayer. In seven short ayahs it praises Allah, affirms that He alone is worshipped, and asks Him for guidance to the straight path.",
      "Surah Fatiha Quran ka aaghaz hai aur har namaz ki har rakat mein parhi jati hai. Saat chhoti ayaat mein Allah ki tareef hai, yeh iqraar hai ke ibadat sirf usi ki hai, aur us se seedhe raaste ki hidayat maangi jati hai.",
    ),
    learn: t(
      [
        "All praise belongs to Allah, the Lord of all the worlds, the Most Merciful.",
        "Allah is the Master of the Day of Judgement.",
        "We worship Allah alone and ask help from Him alone.",
        "The most important request is guidance to the straight path.",
      ],
      [
        "Saari tareef Allah ke liye hai jo tamaam jahanon ka Rabb aur bohat meharbaan hai.",
        "Allah hi Roz-e-Jaza ka Malik hai.",
        "Hum sirf Allah ki ibadat karte hain aur sirf usi se madad maangte hain.",
        "Sab se ahem dua seedhe raaste ki hidayat hai.",
      ],
    ),
    apply: t(
      [
        "Slow down when reciting Al-Fatiha in prayer and think about what each ayah means.",
        "Turn to Allah first for help before relying on anyone else.",
        "Ask for guidance daily, even in matters you think you already understand.",
      ],
      [
        "Namaz mein Fatiha aahista parhein aur har ayat ke maani par ghaur karein.",
        "Kisi aur par bharosa karne se pehle Allah se madad maangein.",
        "Rozana hidayat maangein, un maamlaat mein bhi jin ke baare mein lagta hai ke hum jaante hain.",
      ],
    ),
    reflect: t(
      "When you say that you worship and seek help from Allah alone, which part of your day does that change?",
      "Jab aap kehte hain ke sirf Allah ki ibadat aur sirf usi se madad, to yeh aap ke din ka kaun sa hissa badalta hai?",
    ),
    quiz: quiz("1-1",
      ["What does the worshipper ask for in Al-Fatiha?", "Surah Fatiha mein banda kya maangta hai?"],
      [["Wealth", "Guidance to the straight path", "Long life", "Victory"], ["Daulat", "Seedhe raaste ki hidayat", "Lambi umar", "Fateh"]],
      1,
      ["The passage asks Allah to guide us to the straight path.", "Is surah mein Allah se seedhe raaste ki hidayat maangi gayi hai."],
      "Quran 1:6–7"),
  },

  // ───────────── 2. Al-Baqarah ─────────────
  {
    id: "2-152", surah: 2, from: 152, to: 157,
    topics: ["remembrance", "gratitude", "patience", "trials"],
    keywords: t(["dhikr", "sabr", "shukr", "tests", "loss"], ["zikr", "sabr", "shukr", "aazmaish", "nuqsaan"]),
    why: t(
      "These ayahs connect three habits: remembering Allah, being grateful, and being patient. They say plainly that people will be tested, and describe how the patient respond when loss comes.",
      "Yeh ayaat teen aadaton ko jorti hain: Allah ka zikr, shukr aur sabr. In mein saaf bataya gaya hai ke logon ki aazmaish hogi, aur sabr karne wale nuqsaan ke waqt kya kehte hain.",
    ),
    learn: t(
      [
        "Allah says: remember Me and I will remember you; be grateful and do not be ungrateful.",
        "Seek help through patience and prayer; Allah is with the patient.",
        "People are tested with fear, hunger and loss of wealth, lives and crops.",
        "The patient say that we belong to Allah and to Him we return.",
      ],
      [
        "Allah farmata hai: tum mujhe yaad karo, main tumhein yaad karunga; shukr karo aur nashukri na karo.",
        "Sabr aur namaz se madad lo; Allah sabr karne walon ke saath hai.",
        "Logon ko khauf, bhook aur maal, jaan aur phalon ke nuqsaan se aazmaya jata hai.",
        "Sabr wale kehte hain ke hum Allah hi ke hain aur usi ki taraf lautne wale hain.",
      ],
    ),
    apply: t(
      [
        "Make a short daily time for remembering Allah, even a few minutes.",
        "When something goes wrong, pray and be patient before reacting.",
        "Name one blessing each day and thank Allah for it.",
      ],
      [
        "Rozana Allah ke zikr ke liye thora sa waqt muqarrar karein, chahe chand minute hi hon.",
        "Jab kuch bura ho to react karne se pehle namaz aur sabr se kaam lein.",
        "Har din ek naimat ka naam lein aur us par Allah ka shukr ada karein.",
      ],
    ),
    reflect: t(
      "Which recent difficulty could you meet with patience and prayer instead of complaint?",
      "Haal hi ki kaun si mushkil aisi hai jis ka saamna aap shikayat ke bajaye sabr aur namaz se kar sakte hain?",
    ),
    related: [{ surah: 2, from: 45, to: 46 }],
    quiz: quiz("2-152",
      ["According to these ayahs, Allah is with whom?", "In ayaat ke mutabiq Allah kis ke saath hai?"],
      [["The patient", "The wealthy", "The strong", "The famous"], ["Sabr karne walon ke", "Maaldaaron ke", "Taaqatwaron ke", "Mash'hoor logon ke"]],
      0,
      ["The passage says Allah is with the patient.", "Ayat mein hai ke Allah sabr karne walon ke saath hai."],
      "Quran 2:153"),
  },
  {
    id: "2-183", surah: 2, from: 183, to: 185,
    topics: ["fasting", "ramadan", "taqwa", "ease"],
    keywords: t(["fasting", "ramadan", "sawm", "quran revealed"], ["roza", "ramzan", "quran nazil", "taqwa"]),
    why: t(
      "These are the ayahs that prescribe fasting in Ramadan. They give its purpose, which is taqwa (mindfulness of Allah), and remind us that Allah wants ease for us, not hardship.",
      "Yeh woh ayaat hain jin mein Ramzan ke roze farz kiye gaye. In mein rozay ka maqsad taqwa bataya gaya hai, aur yaad dilaya gaya hai ke Allah hamare liye aasani chahta hai, mushkil nahin.",
    ),
    learn: t(
      [
        "Fasting was prescribed for believers as it was for those before them, so that they may gain taqwa.",
        "Ramadan is the month in which the Quran was sent down as guidance.",
        "Someone who is ill or travelling may make up the missed days later.",
        "Allah wants ease for you; complete the days and glorify Him and be grateful.",
      ],
      [
        "Roze imaan walon par farz kiye gaye jaise pehle logon par kiye gaye the, taake un mein taqwa paida ho.",
        "Ramzan woh mahina hai jis mein Quran hidayat ban kar nazil hua.",
        "Jo beemar ho ya safar mein ho, woh chhoote hue roze baad mein poore kar sakta hai.",
        "Allah tumhare liye aasani chahta hai; ginti poori karo, us ki baraai bayan karo aur shukr karo.",
      ],
    ),
    apply: t(
      [
        "Set one taqwa goal for Ramadan, such as guarding the tongue while fasting.",
        "Give the Quran extra time in Ramadan, since it is the month of the Quran.",
        "Keep a note of missed fasts so you can make them up.",
      ],
      [
        "Ramzan ke liye taqwa ka ek maqsad rakhein, jaise rozay mein zabaan ki hifazat.",
        "Ramzan mein Quran ko zyada waqt dein, kyunke yeh Quran ka mahina hai.",
        "Chhoote hue rozon ka hisaab likh lein taake unhein poora kar sakein.",
      ],
    ),
    reflect: t(
      "What would a Ramadan that truly increased your taqwa look like?",
      "Aisa Ramzan kaisa hoga jo waqai aap ka taqwa barha de?",
    ),
    quiz: quiz("2-183",
      ["What purpose of fasting is named in these ayahs?", "In ayaat mein rozay ka kya maqsad bataya gaya hai?"],
      [["To lose weight", "So that you may gain taqwa", "To save money", "To impress others"], ["Wazan kam karna", "Taake tum mein taqwa paida ho", "Paise bachana", "Logon ko mutasir karna"]],
      1,
      ["Ayah 183 says fasting was prescribed so that you may gain taqwa.", "Ayat 183 mein hai ke roze is liye farz hue taake tum mutaqi ban jao."],
      "Quran 2:183"),
  },
  {
    id: "2-186", surah: 2, from: 186, to: 186,
    topics: ["dua", "hope", "nearness"],
    keywords: t(["dua", "near", "answer", "call"], ["dua", "qareeb", "qabool", "pukaar"]),
    why: t(
      "This single ayah answers a simple question: where is Allah when I call Him? It says He is near and responds to the one who calls on Him.",
      "Yeh ek ayat ek saada sawal ka jawab deti hai: jab main Allah ko pukaroon to woh kahan hai? Is mein hai ke woh qareeb hai aur pukaarne wale ki pukaar ka jawab deta hai.",
    ),
    learn: t(
      [
        "Allah is near to His servants.",
        "He responds to the call of the one who calls upon Him.",
        "People are asked to respond to Him and believe in Him so they may be guided.",
      ],
      [
        "Allah apne bandon ke qareeb hai.",
        "Woh pukaarne wale ki pukaar ka jawab deta hai.",
        "Logon se kaha gaya hai ke woh bhi us ki baat maanein aur us par imaan laayein taake hidayat paayein.",
      ],
    ),
    apply: t(
      [
        "Speak to Allah directly in your own words, at any time.",
        "Pair your dua with obeying Him in daily life.",
      ],
      [
        "Kisi bhi waqt apne alfaaz mein seedha Allah se baat karein.",
        "Dua ke saath rozmarra zindagi mein us ki farmabardari bhi karein.",
      ],
    ),
    reflect: t(
      "What is one thing you have not yet asked Allah for, even though He is near?",
      "Woh kaun si cheez hai jo aap ne ab tak Allah se nahin maangi, halaanke woh qareeb hai?",
    ),
    related: [{ surah: 40, from: 60, to: 60 }],
    quiz: quiz("2-186",
      ["What does this ayah say about Allah when His servants ask about Him?", "Jab bande Allah ke baare mein poochte hain to yeh ayat kya kehti hai?"],
      [["He is far away", "He is near and responds", "He only listens in the mosque", "He answers only scholars"], ["Woh door hai", "Woh qareeb hai aur jawab deta hai", "Woh sirf masjid mein sunta hai", "Woh sirf ulama ko jawab deta hai"]],
      1,
      ["The ayah says Allah is near and responds to the caller.", "Ayat mein hai ke Allah qareeb hai aur pukaarne wale ko jawab deta hai."],
      "Quran 2:186"),
  },
  {
    id: "2-255", surah: 2, from: 255, to: 255,
    topics: ["tawheed", "names-of-allah", "remembrance"],
    keywords: t(["ayat al-kursi", "throne verse", "ever-living", "sustainer"], ["ayat ul kursi", "hayy", "qayyum", "kursi"]),
    why: t(
      "Ayat al-Kursi is one of the best-known ayahs of the Quran. It describes who Allah is: the Ever-Living, the Sustainer of all, whose knowledge and authority cover everything.",
      "Ayat ul Kursi Quran ki sab se mash'hoor ayaat mein se hai. Is mein bataya gaya hai ke Allah kaun hai: hamesha zinda, sab ko qaaim rakhne wala, jis ka ilm aur ikhtiyar har cheez par hai.",
    ),
    learn: t(
      [
        "There is no god but Allah, the Ever-Living, the Sustainer of all.",
        "Neither drowsiness nor sleep overtakes Him.",
        "No one intercedes with Him except by His permission, and He knows what is before and behind people.",
        "Guarding the heavens and the earth does not tire Him; He is the Most High, the Most Great.",
      ],
      [
        "Allah ke siwa koi maabood nahin, woh hamesha zinda aur sab ko qaaim rakhne wala hai.",
        "Na use oongh aati hai na neend.",
        "Us ki ijazat ke baghair koi us ke haan sifarish nahin kar sakta, aur woh logon ka agla pichla sab jaanta hai.",
        "Aasmanon aur zameen ki hifazat use nahin thakaati; woh sab se buland aur azeem hai.",
      ],
    ),
    apply: t(
      [
        "Learn its meaning, not only the words, so your recitation becomes reflection.",
        "When you feel overwhelmed, remember that Allah never tires and never sleeps.",
      ],
      [
        "Sirf alfaaz nahin, is ka matlab bhi seekhein taake tilawat ghaur-o-fikr ban jaye.",
        "Jab bojh mehsoos ho to yaad karein ke Allah na thakta hai na sota hai.",
      ],
    ),
    reflect: t(
      "How does knowing that Allah never sleeps change the way you carry your worries?",
      "Yeh jaanna ke Allah kabhi nahin sota, aap ki pareshaniyon ko uthane ka andaaz kaise badalta hai?",
    ),
    quiz: quiz("2-255",
      ["Which of these does Ayat al-Kursi say about Allah?", "Ayat ul Kursi Allah ke baare mein in mein se kya kehti hai?"],
      [["He rests at night", "Neither drowsiness nor sleep overtakes Him", "He shares His rule", "He forgets sometimes"], ["Woh raat ko aaram karta hai", "Na use oongh aati hai na neend", "Woh apni hukoomat baant-ta hai", "Woh kabhi bhool jata hai"]],
      1,
      ["The ayah states that neither drowsiness nor sleep overtakes Him.", "Ayat mein saaf hai ke na use oongh aati hai na neend."],
      "Quran 2:255"),
  },
  {
    id: "2-262", surah: 2, from: 262, to: 264,
    topics: ["charity", "akhlaq", "sincerity"],
    keywords: t(["sadaqah", "charity", "reminding", "kind word"], ["sadqa", "khairat", "ehsaan jatana", "acha bol"]),
    why: t(
      "These ayahs teach the manners of giving. Charity is meant to help, so it should not be followed by reminding people of the favour or hurting them.",
      "Yeh ayaat dene ke aadaab sikhaati hain. Sadqa madad ke liye hai, is liye us ke baad ehsaan jatana ya takleef dena nahin chahiye.",
    ),
    learn: t(
      [
        "Those who spend for Allah and do not follow it with reminders or hurt have their reward with their Lord.",
        "A kind word and forgiveness are better than charity followed by hurt.",
        "Reminders of favours and hurtful words cancel out charity, like rain washing soil off a smooth rock.",
      ],
      [
        "Jo Allah ki raah mein kharch karte hain aur phir ehsaan nahin jataate na takleef dete hain, un ka ajr un ke Rabb ke paas hai.",
        "Achi baat aur maaf kar dena us sadqay se behtar hai jis ke baad takleef di jaye.",
        "Ehsaan jatana aur dil dukhana sadqay ko zaaya kar deta hai, jaise baarish chikni chattan se mitti baha deti hai.",
      ],
    ),
    apply: t(
      [
        "Give quietly and never bring the favour up later.",
        "If you cannot give money, give a kind word.",
        "Treat the person you help with full dignity.",
      ],
      [
        "Khamoshi se dein aur baad mein kabhi ehsaan ka zikr na karein.",
        "Agar paise na de sakein to acha bol hi de dein.",
        "Jis ki madad karein us ki poori izzat karein.",
      ],
    ),
    reflect: t(
      "Have you ever spoiled a good deed by mentioning it later? How could you guard against that?",
      "Kya kabhi aap ne kisi neki ka baad mein zikr kar ke use kharab kiya? Is se kaise bacha ja sakta hai?",
    ),
    quiz: quiz("2-262",
      ["What do these ayahs call better than charity followed by hurt?", "In ayaat ke mutabiq takleef wale sadqay se behtar kya hai?"],
      [["Giving nothing", "A kind word and forgiveness", "Giving in public", "Giving twice as much"], ["Kuch na dena", "Achi baat aur maafi", "Sab ke saamne dena", "Dugna dena"]],
      1,
      ["Ayah 263 says a kind word and forgiveness are better than charity followed by hurt.", "Ayat 263 mein hai ke achi baat aur maafi takleef wale sadqay se behtar hai."],
      "Quran 2:263"),
  },
  {
    id: "2-285", surah: 2, from: 285, to: 286,
    topics: ["dua", "faith", "mercy", "ease"],
    keywords: t(["end of baqarah", "burden", "capacity", "forgive us"], ["baqarah ki aakhri ayaat", "bojh", "taaqat", "maaf farma"]),
    why: t(
      "The closing ayahs of Al-Baqarah summarise faith and end with a beautiful dua. They contain the reassurance that Allah does not burden a soul beyond what it can bear.",
      "Surah Baqarah ki aakhri ayaat imaan ka khulasa hain aur ek khoobsurat dua par khatam hoti hain. In mein tasalli hai ke Allah kisi jaan par us ki taaqat se zyada bojh nahin daalta.",
    ),
    learn: t(
      [
        "The Messenger and the believers believe in Allah, His angels, His books and His messengers.",
        "Believers say: we hear and we obey; we seek Your forgiveness, our Lord.",
        "Allah does not burden any soul beyond its capacity.",
        "The dua asks not to be held to account for forgetting or mistakes, and asks for pardon and mercy.",
      ],
      [
        "Rasool aur momin Allah, us ke farishton, us ki kitaabon aur us ke rasoolon par imaan rakhte hain.",
        "Momin kehte hain: humne suna aur maana; ae hamare Rabb hum teri maghfirat chahte hain.",
        "Allah kisi jaan par us ki taaqat se zyada bojh nahin daalta.",
        "Dua mein maanga gaya hai ke bhool chook par pakar na ho, aur maafi aur rehmat maangi gayi hai.",
      ],
    ),
    apply: t(
      [
        "When life feels too heavy, remember that Allah does not burden a soul beyond its capacity.",
        "Learn this dua and use it after your own mistakes.",
      ],
      [
        "Jab zindagi bohat bhaari lage to yaad karein ke Allah taaqat se zyada bojh nahin daalta.",
        "Yeh dua seekhein aur apni ghaltiyon ke baad maangein.",
      ],
    ),
    reflect: t(
      "What burden are you carrying right now that you can hand over to Allah in dua?",
      "Is waqt aap kaun sa bojh utha rahe hain jo dua mein Allah ke supurd kar sakte hain?",
    ),
    quiz: quiz("2-285",
      ["According to ayah 286, Allah does not burden a soul beyond what?", "Ayat 286 ke mutabiq Allah kisi jaan par kis cheez se zyada bojh nahin daalta?"],
      [["Its capacity", "Its wealth", "Its age", "Its knowledge"], ["Us ki taaqat", "Us ki daulat", "Us ki umar", "Us ke ilm"]],
      0,
      ["The ayah says Allah does not burden a soul beyond its capacity.", "Ayat mein hai ke Allah kisi jaan par us ki taaqat se zyada bojh nahin daalta."],
      "Quran 2:286"),
  },

  // ───────────── 3. Aal Imran ─────────────
  {
    id: "3-133", surah: 3, from: 133, to: 136,
    topics: ["forgiveness", "akhlaq", "anger", "repentance"],
    keywords: t(["anger", "pardon", "repentance", "spend"], ["ghussa", "maafi", "tauba", "kharch"]),
    why: t(
      "These ayahs urge us to hurry towards Allah's forgiveness and describe the people of taqwa. Their qualities are practical: generosity, controlling anger, forgiving others and turning back to Allah after a sin.",
      "Yeh ayaat Allah ki maghfirat ki taraf jaldi karne ki targheeb deti hain aur mutaqi logon ki sifaat batati hain. Yeh sifaat amli hain: sakhawat, ghussa peena, logon ko maaf karna aur gunah ke baad Allah ki taraf lautna.",
    ),
    learn: t(
      [
        "Hasten to forgiveness from your Lord and a garden as wide as the heavens and the earth.",
        "The people of taqwa spend in ease and hardship, restrain anger and pardon people.",
        "Allah loves those who do good.",
        "When they do wrong they remember Allah, ask forgiveness and do not knowingly persist.",
      ],
      [
        "Apne Rabb ki maghfirat aur us jannat ki taraf jaldi karo jis ki chaurai aasmanon aur zameen jitni hai.",
        "Mutaqi log khushhali aur tangi mein kharch karte hain, ghussa pee jaate hain aur logon ko maaf karte hain.",
        "Allah neki karne walon se mohabbat karta hai.",
        "Jab un se ghalti ho jaye to Allah ko yaad karte hain, maafi maangte hain aur jaan boojh kar us par ararte nahin.",
      ],
    ),
    apply: t(
      [
        "When angry, pause and stay silent before you speak.",
        "Forgive one person you have been holding a grudge against.",
        "After a mistake, seek forgiveness straight away instead of repeating it.",
      ],
      [
        "Ghussay mein bolne se pehle ruk jayein aur khamosh rahein.",
        "Kisi ek shakhs ko maaf kar dein jis ke liye dil mein ranjish hai.",
        "Ghalti ke baad foran maafi maangein, use dohraein nahin.",
      ],
    ),
    reflect: t(
      "Which is harder for you: restraining anger or forgiving afterwards? Why?",
      "Aap ke liye kya zyada mushkil hai: ghussa peena ya baad mein maaf karna? Kyun?",
    ),
    quiz: quiz("3-133",
      ["Which quality of the people of taqwa is mentioned here?", "Yahan mutaqi logon ki kaun si sifat bayan hui hai?"],
      [["They restrain anger", "They never spend", "They avoid people", "They seek fame"], ["Woh ghussa pee jaate hain", "Woh kabhi kharch nahin karte", "Woh logon se door rehte hain", "Woh shohrat chahte hain"]],
      0,
      ["Ayah 134 describes them as those who restrain anger and pardon people.", "Ayat 134 mein unhein ghussa peene aur logon ko maaf karne wala kaha gaya hai."],
      "Quran 3:134"),
  },
  {
    id: "3-159", surah: 3, from: 159, to: 159,
    topics: ["akhlaq", "leadership", "trust", "consultation"],
    keywords: t(["gentleness", "shura", "consult", "tawakkul"], ["narmi", "mashwara", "shura", "tawakkul"]),
    why: t(
      "This ayah describes the gentleness of the Prophet as a mercy from Allah. It teaches leaders, parents and anyone with responsibility to be gentle, consult others and then rely on Allah.",
      "Is ayat mein Nabi ki narmi ko Allah ki rehmat bataya gaya hai. Yeh har zimmedaar, chahe leader ho ya waalidain, ko sikhaati hai ke narmi karein, mashwara karein aur phir Allah par bharosa karein.",
    ),
    learn: t(
      [
        "Gentleness with people is a mercy from Allah.",
        "Harshness and a hard heart drive people away.",
        "Pardon people, ask forgiveness for them and consult them in matters.",
        "Once you decide, rely on Allah; Allah loves those who rely on Him.",
      ],
      [
        "Logon ke saath narmi Allah ki rehmat hai.",
        "Sakhti aur sakht dili logon ko door kar deti hai.",
        "Logon ko maaf karo, un ke liye maghfirat maango aur maamlaat mein un se mashwara karo.",
        "Faisla kar lo to Allah par bharosa karo; Allah bharosa karne walon se mohabbat karta hai.",
      ],
    ),
    apply: t(
      [
        "Ask your family or team for their views before making a shared decision.",
        "Correct others gently, not harshly.",
        "After planning carefully, leave the outcome to Allah.",
      ],
      [
        "Mushtarka faisle se pehle ghar walon ya team se un ki raaye lein.",
        "Doosron ki islah narmi se karein, sakhti se nahin.",
        "Achi tarah mansooba bandi ke baad nateeja Allah par chhor dein.",
      ],
    ),
    reflect: t(
      "Where in your life would gentleness achieve more than harshness?",
      "Aap ki zindagi mein kahan sakhti ke bajaye narmi zyada kaam kar sakti hai?",
    ),
    quiz: quiz("3-159",
      ["After deciding, what does this ayah say to do?", "Faisla karne ke baad yeh ayat kya karne ko kehti hai?"],
      [["Rely on Allah", "Change your mind", "Ask no one", "Keep it secret"], ["Allah par bharosa karo", "Raaye badal lo", "Kisi se na poocho", "Use chhupa lo"]],
      0,
      ["The ayah says: when you have decided, rely upon Allah.", "Ayat mein hai: jab faisla kar lo to Allah par bharosa karo."],
      "Quran 3:159"),
  },
  {
    id: "3-190", surah: 3, from: 190, to: 195,
    topics: ["reflection", "remembrance", "dua", "creation"],
    keywords: t(["signs", "creation", "night and day", "people of understanding"], ["nishaniyan", "takhleeq", "din raat", "aql wale"]),
    why: t(
      "These ayahs invite us to look at the heavens, the earth and the change of night and day as signs. They describe people of understanding who remember Allah in every position and then turn their reflection into dua.",
      "Yeh ayaat aasmanon, zameen aur din raat ke badalne ko nishaniyon ke taur par dekhne ki dawat deti hain. In mein aql walon ka zikr hai jo har haal mein Allah ko yaad karte hain aur apne ghaur-o-fikr ko dua bana lete hain.",
    ),
    learn: t(
      [
        "The creation of the heavens and earth and the alternation of night and day are signs for people of understanding.",
        "They remember Allah standing, sitting and lying on their sides, and reflect on creation.",
        "They say: our Lord, You did not create this without purpose.",
        "Allah does not let the work of any worker be lost, whether male or female.",
      ],
      [
        "Aasmanon aur zameen ki paidaish aur din raat ka aana jaana aql walon ke liye nishaniyan hain.",
        "Woh khare, baithe aur letay Allah ko yaad karte hain aur takhleeq par ghaur karte hain.",
        "Woh kehte hain: ae hamare Rabb, tu ne yeh sab bekaar paida nahin kiya.",
        "Allah kisi amal karne wale ka amal zaaya nahin karta, chahe mard ho ya aurat.",
      ],
    ),
    apply: t(
      [
        "Spend a few minutes looking at the sky or nature and think about its Creator.",
        "Remember Allah in every position: walking, sitting, before sleep.",
      ],
      [
        "Kuch minute aasmaan ya qudrat ko dekhein aur us ke Khaaliq ke baare mein sochein.",
        "Har haal mein Allah ko yaad karein: chalte, baithe, sone se pehle.",
      ],
    ),
    reflect: t(
      "What did you see today that reminded you creation has a purpose?",
      "Aaj aap ne kya dekha jis ne yaad dilaya ke takhleeq ka koi maqsad hai?",
    ),
    quiz: quiz("3-190",
      ["In which positions do the people of understanding remember Allah?", "Aql wale kin halaton mein Allah ko yaad karte hain?"],
      [["Only in the mosque", "Standing, sitting and lying on their sides", "Only in Ramadan", "Only when in trouble"], ["Sirf masjid mein", "Khare, baithe aur letay", "Sirf Ramzan mein", "Sirf mushkil mein"]],
      1,
      ["Ayah 191 says they remember Allah standing, sitting and lying on their sides.", "Ayat 191 mein hai ke woh khare, baithe aur letay Allah ko yaad karte hain."],
      "Quran 3:191"),
  },

  // ───────────── 4–10 ─────────────
  {
    id: "4-36", surah: 4, from: 36, to: 36,
    topics: ["tawheed", "parents", "family", "neighbours", "akhlaq"],
    keywords: t(["neighbour", "orphans", "kindness", "arrogance"], ["parosi", "yateem", "husn-e-sulook", "takabbur"]),
    why: t(
      "This ayah puts worship of Allah and kindness to people side by side. It lists the people we owe good treatment, from parents to neighbours to travellers.",
      "Yeh ayat Allah ki ibadat aur logon se bhalai ko saath saath rakhti hai. Is mein un logon ki fehrist hai jin se acha sulook karna hai, waalidain se le kar parosiyon aur musafiron tak.",
    ),
    learn: t(
      [
        "Worship Allah and associate nothing with Him.",
        "Be good to parents, relatives, orphans and the needy.",
        "Be good to the near neighbour, the distant neighbour, the companion at your side and the traveller.",
        "Allah does not like those who are arrogant and boastful.",
      ],
      [
        "Allah ki ibadat karo aur kisi ko us ka shareek na banao.",
        "Waalidain, rishtedaaron, yateemon aur miskeenon se acha sulook karo.",
        "Qareebi parosi, door ke parosi, saath rehne wale aur musafir se bhalai karo.",
        "Allah ghuroor karne wale aur shekhi bagharne wale ko pasand nahin karta.",
      ],
    ),
    apply: t(
      [
        "Check on a neighbour this week, even with a greeting or small gift.",
        "Choose one person from the list in this ayah and do something kind for them.",
        "Watch for boasting in your speech and replace it with gratitude.",
      ],
      [
        "Is hafte kisi parosi ki khairiyat poochein, salaam ya chhote se tohfe se hi sahi.",
        "Is ayat ki fehrist mein se ek shakhs chunein aur us ke saath koi bhalai karein.",
        "Apni baat mein shekhi par nazar rakhein aur us ki jagah shukr karein.",
      ],
    ),
    reflect: t(
      "Who on this list have you been neglecting lately?",
      "Is fehrist mein se kise aap ne haal mein nazar andaaz kiya hai?",
    ),
    quiz: quiz("4-36",
      ["Which group is mentioned in this ayah as deserving good treatment?", "Is ayat mein kin logon se acha sulook karne ka zikr hai?"],
      [["Neighbours", "Only scholars", "Only the rich", "Only friends"], ["Parosi", "Sirf ulama", "Sirf ameer", "Sirf dost"]],
      0,
      ["The ayah mentions the near and distant neighbour among those to be treated well.", "Ayat mein qareebi aur door ke parosi ka zikr hai."],
      "Quran 4:36"),
  },
  {
    id: "5-8", surah: 5, from: 8, to: 8,
    topics: ["justice", "akhlaq", "taqwa"],
    keywords: t(["justice", "fairness", "witness", "hatred"], ["insaaf", "adl", "gawahi", "nafrat"]),
    why: t(
      "This ayah sets a high standard of fairness: be just even towards people you dislike. Justice here is linked directly to taqwa.",
      "Yeh ayat insaaf ka ooncha mayaar deti hai: un logon ke saath bhi insaaf karo jinhein tum pasand nahin karte. Yahan insaaf ko seedha taqwa se joda gaya hai.",
    ),
    learn: t(
      [
        "Stand firm for Allah as witnesses to justice.",
        "Do not let dislike of a people lead you to be unjust.",
        "Being just is closer to taqwa.",
      ],
      [
        "Allah ke liye insaaf ki gawahi par mazbooti se qaaim raho.",
        "Kisi qaum ki dushmani tumhein be-insaafi par na ubhaare.",
        "Insaaf karna taqwa ke zyada qareeb hai.",
      ],
    ),
    apply: t(
      [
        "Speak fairly about people you disagree with.",
        "When settling a dispute, judge by the facts, not by who you like.",
      ],
      [
        "Jin se ikhtilaf ho un ke baare mein bhi insaaf se baat karein.",
        "Jhagra niptate waqt haqaiq dekhein, yeh nahin ke kaun pasand hai.",
      ],
    ),
    reflect: t(
      "Is there someone you find it hard to be fair to? What would justice look like there?",
      "Kya koi aisa hai jis ke saath insaaf karna mushkil lagta hai? Wahan insaaf kaisa hoga?",
    ),
    quiz: quiz("5-8",
      ["According to this ayah, being just is closer to what?", "Is ayat ke mutabiq insaaf kis cheez ke zyada qareeb hai?"],
      [["Wealth", "Taqwa", "Fame", "Power"], ["Daulat", "Taqwa", "Shohrat", "Taaqat"]],
      1,
      ["The ayah says: be just, that is closer to taqwa.", "Ayat mein hai: insaaf karo, yeh taqwa ke zyada qareeb hai."],
      "Quran 5:8"),
  },
  {
    id: "6-162", surah: 6, from: 162, to: 163,
    topics: ["tawheed", "sincerity", "worship"],
    keywords: t(["sincerity", "my prayer", "my life and death", "purpose"], ["ikhlaas", "meri namaz", "jeena marna", "maqsad"]),
    why: t(
      "These two ayahs are a short statement of a believer's whole life: prayer, worship, living and dying all for Allah. They turn faith into a life purpose.",
      "Yeh do ayaat momin ki poori zindagi ka mukhtasar bayan hain: namaz, ibadat, jeena aur marna sab Allah ke liye. Yeh imaan ko zindagi ka maqsad bana deti hain.",
    ),
    learn: t(
      [
        "My prayer, my worship, my living and my dying are for Allah, Lord of the worlds.",
        "He has no partner.",
        "This is what the Prophet was commanded to declare.",
      ],
      [
        "Meri namaz, meri qurbani, mera jeena aur mera marna Allah Rabb-ul-Aalameen ke liye hai.",
        "Us ka koi shareek nahin.",
        "Nabi ko yahi elaan karne ka hukm diya gaya.",
      ],
    ),
    apply: t(
      [
        "Begin your work with the intention of pleasing Allah.",
        "Ask before a decision: is this for Allah or only for people's approval?",
      ],
      [
        "Apna kaam Allah ki raza ki niyyat se shuru karein.",
        "Faisle se pehle poochein: yeh Allah ke liye hai ya sirf logon ki waah waah ke liye?",
      ],
    ),
    reflect: t(
      "Which ordinary part of your day could become worship with the right intention?",
      "Aap ke din ka kaun sa aam kaam sahi niyyat se ibadat ban sakta hai?",
    ),
  },
  {
    id: "8-2", surah: 8, from: 2, to: 4,
    topics: ["faith", "trust", "prayer", "charity"],
    keywords: t(["true believers", "tawakkul", "faith increases"], ["sachay momin", "tawakkul", "imaan barhna"]),
    why: t(
      "These ayahs describe the believers in truth. They give a simple checklist: a heart that is moved by Allah's mention, faith that grows with the Quran, reliance on Allah, prayer and spending.",
      "Yeh ayaat sachay momino ki pehchaan batati hain. In mein saada fehrist hai: Allah ke zikr par dil ka kaanpna, Quran se imaan ka barhna, Allah par bharosa, namaz aur kharch karna.",
    ),
    learn: t(
      [
        "Believers' hearts tremble when Allah is mentioned.",
        "Their faith increases when His ayahs are recited to them.",
        "They rely on their Lord, establish prayer and spend from what they are given.",
        "For them are ranks with their Lord, forgiveness and noble provision.",
      ],
      [
        "Jab Allah ka zikr ho to momino ke dil kaanp jaate hain.",
        "Jab un par us ki ayaat parhi jayein to un ka imaan barh jata hai.",
        "Woh apne Rabb par bharosa karte hain, namaz qaaim karte hain aur diye hue rizq mein se kharch karte hain.",
        "Un ke liye un ke Rabb ke paas darjaat, maghfirat aur izzat wala rizq hai.",
      ],
    ),
    apply: t(
      [
        "Listen to the Quran attentively for a few minutes each day.",
        "Give regularly from what you have, even a small amount.",
      ],
      [
        "Rozana kuch minute tawajjuh se Quran sunein.",
        "Jo kuch hai us mein se baqaidgi se dein, chahe thora hi ho.",
      ],
    ),
    reflect: t(
      "When did a Quran recitation last move your heart?",
      "Aakhri baar kab Quran ki tilawat ne aap ka dil hila diya tha?",
    ),
    quiz: quiz("8-2",
      ["What happens to the believers' faith when Allah's ayahs are recited?", "Jab Allah ki ayaat parhi jati hain to momino ke imaan ka kya hota hai?"],
      [["It increases", "It stays the same", "It decreases", "They ignore it"], ["Barh jata hai", "Waisa hi rehta hai", "Kam ho jata hai", "Woh dhyan nahin dete"]],
      0,
      ["Ayah 2 says their faith increases when His ayahs are recited.", "Ayat 2 mein hai ke ayaat sun kar un ka imaan barh jata hai."],
      "Quran 8:2"),
  },
  {
    id: "9-128", surah: 9, from: 128, to: 129,
    topics: ["prophet", "trust", "mercy"],
    keywords: t(["messenger", "compassion", "hasbiyallah", "sufficient"], ["rasool", "shafqat", "hasbiyallah", "kaafi"]),
    why: t(
      "These closing ayahs of Surah At-Tawbah describe the Messenger's care for people. They end with words of complete reliance on Allah.",
      "Surah Tauba ki yeh aakhri ayaat Rasool ki logon se shafqat bayan karti hain. Yeh Allah par mukammal bharose ke alfaaz par khatam hoti hain.",
    ),
    learn: t(
      [
        "A Messenger came from among the people themselves.",
        "Their hardship weighed on him; he was deeply concerned for them, and kind and merciful to the believers.",
        "If people turn away, say: Allah is sufficient for me; I rely on Him, the Lord of the Great Throne.",
      ],
      [
        "Logon ke darmiyan se hi ek Rasool aaye.",
        "Logon ki takleef un par bhaari thi; woh un ki bhalai ke khwahishmand aur momino par bohat meharbaan aur raheem the.",
        "Agar log munh pher lein to kaho: mere liye Allah kaafi hai; main usi par bharosa karta hoon, woh Arsh-e-Azeem ka Rabb hai.",
      ],
    ),
    apply: t(
      [
        "Care about others' difficulties as the Messenger did.",
        "When people let you down, say that Allah is sufficient for you and keep going.",
      ],
      [
        "Rasool ki tarah doosron ki mushkilaat ki fikr karein.",
        "Jab log saath chhor dein to kahein ke Allah mere liye kaafi hai aur aage barhte rahein.",
      ],
    ),
    reflect: t(
      "Whose hardship should be weighing on you more than it does?",
      "Kis ki takleef ko aap ko is se zyada mehsoos karna chahiye?",
    ),
  },
  {
    id: "10-57", surah: 10, from: 57, to: 58,
    topics: ["quran", "healing", "mercy", "gratitude"],
    keywords: t(["healing", "quran", "rejoice", "hearts"], ["shifa", "quran", "khushi", "dil"]),
    why: t(
      "These ayahs describe what the Quran is for the human heart: advice, healing, guidance and mercy. They tell us what is truly worth rejoicing over.",
      "Yeh ayaat batati hain ke Quran insaani dil ke liye kya hai: naseehat, shifa, hidayat aur rehmat. Yeh batati hain ke asal khushi kis cheez par honi chahiye.",
    ),
    learn: t(
      [
        "An instruction has come from your Lord, and healing for what is in the hearts.",
        "It is guidance and mercy for the believers.",
        "Rejoice in Allah's bounty and mercy; that is better than what people gather.",
      ],
      [
        "Tumhare Rabb ki taraf se naseehat aa gayi hai aur dilon ki beemariyon ke liye shifa.",
        "Yeh momino ke liye hidayat aur rehmat hai.",
        "Allah ke fazl aur rehmat par khush ho; yeh us se behtar hai jo log jama karte hain.",
      ],
    ),
    apply: t(
      [
        "When your heart is troubled, open the Quran and read slowly.",
        "Count guidance as a blessing worth more than possessions.",
      ],
      [
        "Jab dil pareshan ho to Quran kholein aur aahista parhein.",
        "Hidayat ko maal se barh kar naimat samjhein.",
      ],
    ),
    reflect: t(
      "What do you usually rejoice over, and how does that compare with what these ayahs name?",
      "Aap aam taur par kis cheez par khush hote hain, aur yeh in ayaat ki batai hui cheez ke muqable mein kaisa hai?",
    ),
    quiz: quiz("10-57",
      ["What does ayah 57 say the Quran is for what is in the hearts?", "Ayat 57 ke mutabiq Quran dilon ke liye kya hai?"],
      [["A burden", "Healing", "A puzzle", "A story only"], ["Bojh", "Shifa", "Paheli", "Sirf kahani"]],
      1,
      ["The ayah calls it healing for what is in the hearts.", "Ayat mein ise dilon ki beemariyon ke liye shifa kaha gaya hai."],
      "Quran 10:57"),
  },

  // ───────────── 12–18 ─────────────
  {
    id: "12-86", surah: 12, from: 86, to: 87,
    topics: ["hope", "patience", "grief", "dua"],
    keywords: t(["yaqub", "grief", "do not despair", "yusuf"], ["yaqoob", "gham", "mayoos na ho", "yusuf"]),
    why: t(
      "In these ayahs Prophet Yaqub, grieving for his sons, shows how a believer handles sorrow. He takes his complaint to Allah alone and tells his sons never to lose hope in Allah's mercy.",
      "In ayaat mein Hazrat Yaqoob apne beton ke gham mein dikhate hain ke momin dukh ko kaise sambhalta hai. Woh apni shikayat sirf Allah se karte hain aur beton se kehte hain ke Allah ki rehmat se kabhi mayoos na hona.",
    ),
    learn: t(
      [
        "Yaqub said he complained of his grief and sorrow only to Allah.",
        "He told his sons to go and search for Yusuf and his brother.",
        "Do not despair of relief from Allah; only those who reject faith despair of it.",
      ],
      [
        "Hazrat Yaqoob ne kaha ke main apne gham aur dukh ki shikayat sirf Allah se karta hoon.",
        "Unhon ne beton se kaha ke jao aur Yusuf aur us ke bhai ko talaash karo.",
        "Allah ki rehmat se mayoos na ho; us se sirf inkaar karne wale mayoos hote hain.",
      ],
    ),
    apply: t(
      [
        "Pour out your sadness to Allah in dua; it is not weakness.",
        "Keep making effort while you hope, as Yaqub sent his sons to search.",
      ],
      [
        "Apna dukh dua mein Allah ke saamne rakh dein; yeh kamzori nahin.",
        "Umeed ke saath koshish bhi jaari rakhein, jaise Hazrat Yaqoob ne beton ko talaash ke liye bheja.",
      ],
    ),
    reflect: t(
      "Who do you usually complain to first, and what would change if you went to Allah first?",
      "Aap aam taur par pehle kis se shikayat karte hain, aur agar pehle Allah ke paas jayein to kya badlega?",
    ),
    quiz: quiz("12-86",
      ["To whom did Yaqub say he complained of his grief?", "Hazrat Yaqoob ne apne gham ki shikayat kis se karne ka kaha?"],
      [["His sons", "The king", "Allah alone", "No one"], ["Apne beton se", "Badshah se", "Sirf Allah se", "Kisi se nahin"]],
      2,
      ["Ayah 86 says he complained of his grief and sorrow only to Allah.", "Ayat 86 mein hai ke woh apne gham ki shikayat sirf Allah se karte the."],
      "Quran 12:86"),
  },
  {
    id: "13-28", surah: 13, from: 28, to: 28,
    topics: ["remembrance", "peace", "heart"],
    keywords: t(["dhikr", "peace of heart", "tranquility", "anxiety"], ["zikr", "dil ka sukoon", "itminaan", "bechaini"]),
    why: t(
      "This short ayah names the source of real calm: the remembrance of Allah. It speaks directly to anyone looking for peace of heart.",
      "Yeh chhoti si ayat asal sukoon ka zariya batati hai: Allah ka zikr. Yeh har us shakhs se baat karti hai jo dil ka sukoon dhoond raha hai.",
    ),
    learn: t(
      [
        "Those who believe find their hearts at rest through the remembrance of Allah.",
        "Hearts find rest in the remembrance of Allah.",
      ],
      [
        "Imaan walon ke dil Allah ke zikr se mutmaeen hote hain.",
        "Dilon ko Allah ke zikr hi se itminaan milta hai.",
      ],
    ),
    apply: t(
      [
        "When anxious, sit quietly and remember Allah for a few minutes.",
        "Replace some scrolling time with dhikr.",
      ],
      [
        "Bechaini mein kuch minute khamoshi se baith kar Allah ka zikr karein.",
        "Phone scroll karne ka kuch waqt zikr se badal dein.",
      ],
    ),
    reflect: t(
      "Where do you usually look for calm, and does it last?",
      "Aap aam taur par sukoon kahan dhoondte hain, aur kya woh qaaim rehta hai?",
    ),
    quiz: quiz("13-28",
      ["In what do hearts find rest, according to this ayah?", "Is ayat ke mutabiq dilon ko kis cheez se itminaan milta hai?"],
      [["Wealth", "Entertainment", "The remembrance of Allah", "Praise from people"], ["Daulat", "Tafreeh", "Allah ka zikr", "Logon ki tareef"]],
      2,
      ["The ayah says hearts find rest in the remembrance of Allah.", "Ayat mein hai ke dilon ko Allah ke zikr se itminaan milta hai."],
      "Quran 13:28"),
  },
  {
    id: "14-7", surah: 14, from: 7, to: 7,
    topics: ["gratitude"],
    keywords: t(["shukr", "thankfulness", "increase"], ["shukr", "shukrguzari", "izafa"]),
    why: t(
      "This ayah gives a clear rule about gratitude: if you are grateful, Allah will give you more. It also warns against ingratitude.",
      "Yeh ayat shukr ke baare mein wazeh usool deti hai: agar tum shukr karoge to Allah aur zyada dega. Is mein nashukri se khabardaar bhi kiya gaya hai.",
    ),
    learn: t(
      [
        "Allah announced: if you are grateful, I will surely increase you.",
        "If you are ungrateful, His punishment is severe.",
      ],
      [
        "Allah ne elaan kiya: agar tum shukr karoge to main tumhein zaroor zyada doonga.",
        "Agar nashukri karoge to us ka azaab sakht hai.",
      ],
    ),
    apply: t(
      [
        "Write down three things you are grateful for each night.",
        "Thank people too, as a habit of a grateful heart.",
      ],
      [
        "Har raat teen cheezein likhein jin par aap shukarguzaar hain.",
        "Logon ka bhi shukriya ada karein, yeh shukrguzaar dil ki aadat hai.",
      ],
    ),
    reflect: t(
      "Which blessing do you use every day without thanking Allah for it?",
      "Kaun si naimat aap rozana istemal karte hain magar us par Allah ka shukr nahin karte?",
    ),
    quiz: quiz("14-7",
      ["What does Allah say He will do if people are grateful?", "Allah ne kaha ke log shukr karein to woh kya karega?"],
      [["Test them more", "Increase them", "Leave them as they are", "Nothing"], ["Aur aazmaega", "Aur zyada dega", "Waisa hi chhor dega", "Kuch nahin"]],
      1,
      ["The ayah says: if you are grateful, I will surely increase you.", "Ayat mein hai: agar shukr karoge to main zaroor zyada doonga."],
      "Quran 14:7"),
  },
  {
    id: "16-90", surah: 16, from: 90, to: 90,
    topics: ["justice", "akhlaq", "family"],
    keywords: t(["justice", "ihsan", "relatives", "oppression"], ["adl", "ehsaan", "rishtedaar", "zulm"]),
    why: t(
      "This ayah gathers the core of good conduct in one sentence: three things Allah commands and three things He forbids.",
      "Yeh ayat ek jumle mein achay akhlaaq ka nichor jama karti hai: teen cheezon ka Allah hukm deta hai aur teen se rokta hai.",
    ),
    learn: t(
      [
        "Allah commands justice, doing good and giving to relatives.",
        "He forbids indecency, wrongdoing and oppression.",
        "He instructs us so that we may take heed.",
      ],
      [
        "Allah adl, ehsaan aur rishtedaaron ko dene ka hukm deta hai.",
        "Woh be-hayaai, buraai aur zulm se rokta hai.",
        "Woh naseehat karta hai taake hum samajh lein.",
      ],
    ),
    apply: t(
      [
        "Go beyond what is required: add kindness (ihsan) to fairness.",
        "Support a relative in need this month.",
      ],
      [
        "Sirf zaroori se aage barhein: insaaf ke saath ehsaan bhi karein.",
        "Is mahine kisi zaroorat mand rishtedaar ki madad karein.",
      ],
    ),
    reflect: t(
      "Which of the three commands in this ayah needs more attention in your life?",
      "Is ayat ke teen ahkaam mein se kis par aap ki zindagi mein zyada tawajjuh chahiye?",
    ),
    quiz: quiz("16-90",
      ["Which of these does Allah command in this ayah?", "Is ayat mein Allah in mein se kis ka hukm deta hai?"],
      [["Justice", "Oppression", "Indecency", "Wrongdoing"], ["Adl", "Zulm", "Be-hayaai", "Buraai"]],
      0,
      ["The ayah says Allah commands justice, good conduct and giving to relatives.", "Ayat mein hai ke Allah adl, ehsaan aur rishtedaaron ko dene ka hukm deta hai."],
      "Quran 16:90"),
  },
  {
    id: "16-125", surah: 16, from: 125, to: 128,
    topics: ["dawah", "akhlaq", "patience", "speech"],
    keywords: t(["inviting", "wisdom", "good advice", "debate"], ["dawat", "hikmat", "achi naseehat", "behas"]),
    why: t(
      "These ayahs teach how to invite others to Allah's way and how to respond when hurt. The method is wisdom, good advice, the best manner of discussion, and patience.",
      "Yeh ayaat sikhaati hain ke doosron ko Allah ki raah ki taraf kaise bulaya jaye aur takleef milne par kaise jawab diya jaye. Tareeqa hai hikmat, achi naseehat, behtareen andaaz mein guftagu aur sabr.",
    ),
    learn: t(
      [
        "Invite to the way of your Lord with wisdom and good advice, and discuss in the best way.",
        "Allah knows best who is guided.",
        "Responding only in equal measure is allowed, but being patient is better.",
        "Allah is with those who are mindful of Him and who do good.",
      ],
      [
        "Apne Rabb ki raah ki taraf hikmat aur achi naseehat se bulao, aur behtareen tareeqay se behas karo.",
        "Allah behtar jaanta hai ke kaun hidayat par hai.",
        "Barabar badla lena jaaiz hai, lekin sabr karna behtar hai.",
        "Allah taqwa walon aur neki karne walon ke saath hai.",
      ],
    ),
    apply: t(
      [
        "When sharing faith, choose gentle words and the right moment.",
        "Leave the result to Allah; your job is to convey well.",
        "When someone hurts you, choose patience over payback.",
      ],
      [
        "Deen ki baat karte waqt narm alfaaz aur sahi waqt chunein.",
        "Nateeja Allah par chhor dein; aap ka kaam achay andaaz mein pohanchana hai.",
        "Jab koi takleef de to badle ke bajaye sabr chunein.",
      ],
    ),
    reflect: t(
      "Think of a recent argument. Did you discuss in the best manner?",
      "Haal hi ki kisi behas ko yaad karein. Kya aap ne behtareen andaaz mein baat ki?",
    ),
    quiz: quiz("16-125",
      ["How does ayah 125 say we should invite to Allah's way?", "Ayat 125 ke mutabiq Allah ki raah ki taraf kaise bulana chahiye?"],
      [["With force", "With wisdom and good advice", "By mocking others", "Only through debate"], ["Zabardasti se", "Hikmat aur achi naseehat se", "Doosron ka mazaaq uraa kar", "Sirf behas se"]],
      1,
      ["The ayah says to invite with wisdom and good advice.", "Ayat mein hai ke hikmat aur achi naseehat se bulao."],
      "Quran 16:125"),
  },
  {
    id: "17-23", surah: 17, from: 23, to: 24,
    topics: ["parents", "family", "dua", "akhlaq"],
    keywords: t(["parents", "mother", "father", "old age", "respect"], ["waalidain", "maa", "baap", "burhapa", "adab"]),
    why: t(
      "Right after commanding worship of Allah alone, these ayahs command excellent treatment of parents. They go into detail about words, manners and dua, especially when parents grow old.",
      "Sirf Allah ki ibadat ke hukm ke foran baad yeh ayaat waalidain se behtareen sulook ka hukm deti hain. In mein alfaaz, adab aur dua ki tafseel hai, khaas taur par jab waalidain boorhe ho jayein.",
    ),
    learn: t(
      [
        "Your Lord has decreed that you worship none but Him and be excellent to parents.",
        "If they reach old age, do not even say a word of annoyance to them, nor scold them.",
        "Speak to them with noble words and lower to them the wing of humility out of mercy.",
        "Pray: My Lord, have mercy on them as they raised me when I was small.",
      ],
      [
        "Tumhare Rabb ne faisla kar diya hai ke us ke siwa kisi ki ibadat na karo aur waalidain se behtareen sulook karo.",
        "Agar woh burhape ko pohanch jayein to unhein uff tak na kaho aur na jhirko.",
        "Un se izzat se baat karo aur rehmat se un ke saamne aajizi ka baazu jhuka do.",
        "Dua karo: ae mere Rabb, un par rehm farma jaise unhon ne bachpan mein meri parwarish ki.",
      ],
    ),
    apply: t(
      [
        "Watch your tone with your parents, even when tired or frustrated.",
        "Make this dua for your parents daily, whether they are alive or not.",
        "Spend unhurried time with elderly parents.",
      ],
      [
        "Thakan ya jhunjhlahat mein bhi waalidain se lehja narm rakhein.",
        "Rozana waalidain ke liye yeh dua karein, chahe woh zinda hon ya nahin.",
        "Boorhe waalidain ke saath itminaan se waqt guzaarein.",
      ],
    ),
    reflect: t(
      "When did you last speak to your parents with real gentleness?",
      "Aakhri baar kab aap ne apne waalidain se waqai narmi se baat ki thi?",
    ),
    quiz: quiz("17-23",
      ["What does this passage say not to say to parents in old age?", "Yeh ayaat burhape mein waalidain ko kya kehne se rokti hain?"],
      [["Even a word of annoyance", "Thank you", "Salaam", "Their names"], ["Uff tak", "Shukriya", "Salaam", "Un ka naam"]],
      0,
      ["Ayah 23 says do not say even a word of annoyance to them, nor scold them.", "Ayat 23 mein hai ke unhein uff tak na kaho aur na jhirko."],
      "Quran 17:23–24"),
  },
  {
    id: "17-36", surah: 17, from: 36, to: 37,
    topics: ["knowledge", "akhlaq", "humility", "accountability"],
    keywords: t(["rumours", "hearing", "sight", "arrogance"], ["afwaah", "sunna", "dekhna", "takabbur"]),
    why: t(
      "These ayahs warn against following what we have no knowledge of, because our hearing, sight and heart will be questioned. They also warn against walking on the earth with arrogance.",
      "Yeh ayaat us cheez ke peechay chalne se rokti hain jis ka ilm na ho, kyunke hamare kaan, aankh aur dil se sawal hoga. Yeh zameen par akar kar chalne se bhi rokti hain.",
    ),
    learn: t(
      [
        "Do not follow what you have no knowledge of.",
        "Hearing, sight and heart will all be questioned.",
        "Do not walk on the earth arrogantly; you cannot tear the earth or reach the mountains in height.",
      ],
      [
        "Jis baat ka tumhein ilm nahin us ke peechay na pado.",
        "Kaan, aankh aur dil sab se poochha jayega.",
        "Zameen par akar kar na chalo; tum na zameen phaar sakte ho na pahaaron ki oonchai tak pohanch sakte ho.",
      ],
    ),
    apply: t(
      [
        "Check before forwarding any message or news.",
        "Guard what you watch and listen to, knowing it will be asked about.",
        "Walk and speak with humility.",
      ],
      [
        "Koi message ya khabar aage bhejne se pehle tasdeeq karein.",
        "Jo dekhte aur sunte hain us ki hifazat karein, yeh jaante hue ke is ka sawal hoga.",
        "Aajizi se chalein aur baat karein.",
      ],
    ),
    reflect: t(
      "What did you share or believe recently without being sure it was true?",
      "Haal hi mein aap ne kya share kiya ya maana jis ke sach hone ka yaqeen na tha?",
    ),
    quiz: quiz("17-36",
      ["Which faculties does ayah 36 say will be questioned?", "Ayat 36 ke mutabiq kin cheezon se sawal hoga?"],
      [["Hearing, sight and heart", "Only the tongue", "Only the hands", "Nothing"], ["Kaan, aankh aur dil", "Sirf zabaan", "Sirf haath", "Kisi cheez se nahin"]],
      0,
      ["The ayah says hearing, sight and heart will all be questioned.", "Ayat mein hai ke kaan, aankh aur dil sab se poochha jayega."],
      "Quran 17:36"),
  },
  {
    id: "18-10", surah: 18, from: 10, to: 10,
    topics: ["dua", "youth", "guidance", "mercy"],
    keywords: t(["people of the cave", "young believers", "mercy", "right guidance"], ["ashab-e-kahf", "naujawan", "rehmat", "hidayat"]),
    why: t(
      "This ayah records the dua of the young people who took refuge in the cave. It is a short dua for mercy and right direction, useful whenever you face a hard decision.",
      "Yeh ayat un naujawanon ki dua bayan karti hai jinhon ne ghaar mein panaah li. Yeh rehmat aur sahi rahnumai ki chhoti si dua hai jo har mushkil faisle ke waqt kaam aati hai.",
    ),
    learn: t(
      [
        "The youths took refuge in the cave and turned to Allah in dua.",
        "They asked their Lord for mercy from Him.",
        "They asked Him to set right their affair and grant them right guidance.",
      ],
      [
        "Naujawanon ne ghaar mein panaah li aur dua mein Allah ki taraf ruju kiya.",
        "Unhon ne apne Rabb se us ki taraf se rehmat maangi.",
        "Unhon ne maanga ke woh un ke maamle ko durust kare aur sahi rahnumai de.",
      ],
    ),
    apply: t(
      [
        "Use this dua before exams, job choices or other big decisions.",
        "When surrounded by pressure, turn to Allah first, as these youths did.",
      ],
      [
        "Imtihaan, naukri ke intikhab ya kisi bare faisle se pehle yeh dua maangein.",
        "Jab dabaao ho to in naujawanon ki tarah pehle Allah ki taraf rujoo karein.",
      ],
    ),
    reflect: t(
      "Which affair in your life most needs Allah's mercy and right direction now?",
      "Aap ki zindagi ke kis maamle ko is waqt Allah ki rehmat aur sahi rahnumai ki sab se zyada zaroorat hai?",
    ),
  },
  {
    id: "18-23", surah: 18, from: 23, to: 24,
    topics: ["trust", "remembrance", "planning"],
    keywords: t(["in sha allah", "tomorrow", "forgetting"], ["insha allah", "kal", "bhool jana"]),
    why: t(
      "These ayahs teach a daily habit: never say you will certainly do something tomorrow without adding 'if Allah wills'. They also teach to remember Allah when you forget.",
      "Yeh ayaat ek rozana aadat sikhaati hain: kabhi yeh na kaho ke main kal zaroor yeh karunga jab tak 'agar Allah chahe' na kaho. Yeh bhi sikhaati hain ke bhoolne par Allah ko yaad karo.",
    ),
    learn: t(
      [
        "Do not say about anything, 'I will do that tomorrow', without adding 'if Allah wills'.",
        "Remember your Lord when you forget.",
        "Hope that Allah will guide you to what is closer to right.",
      ],
      [
        "Kisi kaam ke baare mein yeh na kaho ke 'main kal karunga' magar yeh ke 'agar Allah chahe'.",
        "Jab bhool jao to apne Rabb ko yaad karo.",
        "Umeed rakho ke Allah tumhein us cheez ki rahnumai karega jo durusti ke zyada qareeb ho.",
      ],
    ),
    apply: t(
      [
        "Say 'in sha Allah' sincerely when making plans, then still make the effort.",
        "When you realise you forgot something, pause and remember Allah.",
      ],
      [
        "Mansooba banate waqt dil se 'insha Allah' kahein, aur phir koshish bhi karein.",
        "Jab ehsaas ho ke kuch bhool gaye to ruk kar Allah ko yaad karein.",
      ],
    ),
    reflect: t(
      "Do you say 'in sha Allah' as a habit of trust or only as a polite word?",
      "Kya aap 'insha Allah' bharose ki aadat ke taur par kehte hain ya sirf rasmi lafz ke taur par?",
    ),
  },
  {
    id: "18-110", surah: 18, from: 110, to: 110,
    topics: ["tawheed", "sincerity", "good-deeds"],
    keywords: t(["one god", "righteous deeds", "sincerity", "meeting allah"], ["ek maabood", "nek amal", "ikhlaas", "Allah se mulaqat"]),
    why: t(
      "The last ayah of Surah Al-Kahf sums up the message in one line: Allah is One, so whoever hopes to meet Him should do good deeds and worship Him alone.",
      "Surah Kahf ki aakhri ayat paighaam ko ek line mein samet deti hai: Allah ek hai, to jo us se milne ki umeed rakhta hai woh nek amal kare aur sirf usi ki ibadat kare.",
    ),
    learn: t(
      [
        "The Prophet is told to say: I am only a human like you, to whom it is revealed that your God is One.",
        "Whoever hopes to meet his Lord should do righteous deeds.",
        "He should not associate anyone in the worship of his Lord.",
      ],
      [
        "Nabi se kaha gaya: kaho main tumhari tarah ek insaan hoon, mujh par wahi aati hai ke tumhara maabood ek hai.",
        "Jo apne Rabb se milne ki umeed rakhta ho woh nek amal kare.",
        "Woh apne Rabb ki ibadat mein kisi ko shareek na kare.",
      ],
    ),
    apply: t(
      [
        "Check your intention: are your deeds for Allah alone?",
        "Do one good deed today that only Allah knows about.",
      ],
      [
        "Apni niyyat parkhein: kya aap ke amal sirf Allah ke liye hain?",
        "Aaj ek aisi neki karein jis ka sirf Allah ko ilm ho.",
      ],
    ),
    reflect: t(
      "How would you live today if you truly hoped to meet your Lord?",
      "Agar aap waqai apne Rabb se milne ki umeed rakhte hon to aaj kaise zindagi guzaarenge?",
    ),
  },

  // ───────────── 20–29 ─────────────
  {
    id: "20-25", surah: 20, from: 25, to: 28,
    topics: ["dua", "speech", "confidence"],
    keywords: t(["musa", "expand my chest", "ease my task", "speech"], ["musa", "sharah sadr", "aasani", "zabaan ki girah"]),
    why: t(
      "This is the dua of Prophet Musa when given a very hard task. It asks for an open heart, an easy task and clear speech, so it fits any moment of nervousness or responsibility.",
      "Yeh Hazrat Musa ki dua hai jab unhein bohat mushkil zimmedari di gayi. Is mein khula dil, aasaan kaam aur saaf zabaan maangi gayi hai, is liye yeh ghabrahat ya zimmedari ke har mauqe par kaam aati hai.",
    ),
    learn: t(
      [
        "Musa asked: My Lord, expand my chest for me.",
        "Ease my task for me.",
        "Untie the knot from my tongue so they understand my speech.",
      ],
      [
        "Hazrat Musa ne dua ki: ae mere Rabb, mera seena khol de.",
        "Mera kaam mere liye aasaan kar de.",
        "Meri zabaan ki girah khol de taake log meri baat samjhein.",
      ],
    ),
    apply: t(
      [
        "Recite this dua before a presentation, exam or difficult conversation.",
        "Ask Allah for ease even in tasks you have prepared well for.",
      ],
      [
        "Presentation, imtihaan ya mushkil guftagu se pehle yeh dua parhein.",
        "Achi tayyari ke baad bhi Allah se aasani maangein.",
      ],
    ),
    reflect: t(
      "What task ahead of you needs an open heart and clear words?",
      "Aap ke saamne kaun sa kaam hai jis ke liye khula dil aur saaf alfaaz chahiye?",
    ),
    quiz: quiz("20-25",
      ["What did Musa ask Allah to untie?", "Hazrat Musa ne Allah se kya kholne ki dua ki?"],
      [["A rope", "The knot from his tongue", "A door", "A bag"], ["Rassi", "Zabaan ki girah", "Darwaza", "Thaila"]],
      1,
      ["Ayah 27 is the request to untie the knot from his tongue.", "Ayat 27 mein zabaan ki girah kholne ki dua hai."],
      "Quran 20:27"),
  },
  {
    id: "20-114", surah: 20, from: 114, to: 114,
    topics: ["knowledge", "dua", "quran"],
    keywords: t(["increase me in knowledge", "learning", "study"], ["ilm mein izafa", "parhai", "seekhna"]),
    why: t(
      "This ayah contains one of the shortest and most useful duas: asking Allah for more knowledge. It shows that learning is something to keep asking for, never finished.",
      "Is ayat mein sab se chhoti aur faidamand duaon mein se ek hai: Allah se ilm mein izafa maangna. Yeh batati hai ke ilm maangte rehna hai, yeh kabhi khatam nahin hota.",
    ),
    learn: t(
      [
        "Allah is exalted, the True King.",
        "The Prophet is told not to hasten with the Quran before its revelation is complete.",
        "He is taught to say: My Lord, increase me in knowledge.",
      ],
      [
        "Allah buland hai, sacha Badshah.",
        "Nabi se kaha gaya ke wahi poori hone se pehle Quran parhne mein jaldi na karein.",
        "Unhein sikhaya gaya ke kahein: ae mere Rabb, mera ilm barha de.",
      ],
    ),
    apply: t(
      [
        "Say this dua before studying or reading the Quran.",
        "Keep learning something beneficial every week.",
      ],
      [
        "Parhne ya Quran ki tilawat se pehle yeh dua parhein.",
        "Har hafte koi faidamand cheez seekhte rahein.",
      ],
    ),
    reflect: t(
      "What beneficial knowledge are you asking Allah to increase in you right now?",
      "Is waqt aap Allah se kaun sa faidamand ilm barhane ki dua kar rahe hain?",
    ),
    quiz: quiz("20-114",
      ["What dua is taught in this ayah?", "Is ayat mein kaun si dua sikhaai gayi hai?"],
      [["My Lord, increase me in wealth", "My Lord, increase me in knowledge", "My Lord, give me rest", "My Lord, make me famous"], ["Ae Rabb, meri daulat barha", "Ae Rabb, mera ilm barha", "Ae Rabb, mujhe aaram de", "Ae Rabb, mujhe mash'hoor kar"]],
      1,
      ["The ayah teaches: My Lord, increase me in knowledge.", "Ayat mein sikhaya gaya: ae mere Rabb, mera ilm barha de."],
      "Quran 20:114"),
  },
  {
    id: "21-87", surah: 21, from: 87, to: 88,
    topics: ["dua", "repentance", "hope", "trials"],
    keywords: t(["yunus", "dhun-nun", "darkness", "distress"], ["yunus", "zun-noon", "andhera", "pareshani"]),
    why: t(
      "These ayahs tell how Prophet Yunus called on Allah from deep darkness, admitting his fault. Allah answered him and saved him from distress, and says He saves the believers in the same way.",
      "Yeh ayaat batati hain ke Hazrat Yunus ne gehre andheron se apni ghalti maan kar Allah ko pukaara. Allah ne un ki dua qabool ki aur unhein gham se nijaat di, aur farmaya ke woh isi tarah momino ko nijaat deta hai.",
    ),
    learn: t(
      [
        "Yunus left in anger and then called out in the darknesses.",
        "He declared that there is no god but Allah, glorified Him, and admitted he had been among the wrongdoers.",
        "Allah answered him and saved him from distress.",
        "Allah says He saves the believers in this way.",
      ],
      [
        "Hazrat Yunus naraazgi mein chale gaye aur phir andheron mein pukaara.",
        "Unhon ne kaha ke Allah ke siwa koi maabood nahin, us ki paaki bayan ki aur maana ke woh zaalimon mein se the.",
        "Allah ne un ki pukaar suni aur unhein gham se nijaat di.",
        "Allah farmata hai ke woh isi tarah momino ko nijaat deta hai.",
      ],
    ),
    apply: t(
      [
        "In distress, combine three things: tawheed, glorifying Allah and admitting your own mistakes.",
        "Never feel too far gone to call on Allah.",
      ],
      [
        "Pareshani mein teen cheezein jama karein: tauheed, Allah ki tasbeeh aur apni ghalti ka iqraar.",
        "Kabhi yeh na sochein ke aap Allah ko pukaarne ke liye bohat door nikal gaye hain.",
      ],
    ),
    reflect: t(
      "Is there a mistake you need to admit before Allah so that you can move forward?",
      "Kya koi ghalti hai jise aage barhne ke liye Allah ke saamne maanna zaroori hai?",
    ),
    quiz: quiz("21-87",
      ["What did Allah do when Yunus called out?", "Jab Hazrat Yunus ne pukaara to Allah ne kya kiya?"],
      [["Ignored him", "Answered him and saved him from distress", "Delayed for years", "Sent him away"], ["Nazar andaaz kiya", "Dua qabool ki aur gham se nijaat di", "Saalon tak der ki", "Door bhej diya"]],
      1,
      ["Ayah 88 says Allah answered him and saved him from distress.", "Ayat 88 mein hai ke Allah ne dua qabool ki aur gham se nijaat di."],
      "Quran 21:88"),
  },
  {
    id: "23-1", surah: 23, from: 1, to: 11,
    topics: ["prayer", "akhlaq", "success", "trust"],
    keywords: t(["successful believers", "khushu", "vain talk", "promises"], ["kamyaab momin", "khushu", "laghw baatein", "wada"]),
    why: t(
      "Surah Al-Mu'minun opens by declaring that the believers have succeeded, then lists their qualities. It is a practical description of a successful life in Allah's sight.",
      "Surah Mominoon is elaan se shuru hoti hai ke momin kamyaab ho gaye, phir un ki sifaat bayan karti hai. Yeh Allah ki nazar mein kamyaab zindagi ki amli tasveer hai.",
    ),
    learn: t(
      [
        "The successful believers are humble in their prayer and turn away from vain talk.",
        "They give zakah and guard their chastity.",
        "They keep their trusts and promises and guard their prayers.",
        "They are the inheritors who will inherit Firdaus.",
      ],
      [
        "Kamyaab momin apni namaz mein aajizi karte hain aur fuzool baaton se munh pherte hain.",
        "Woh zakat dete hain aur apni sharamgaahon ki hifazat karte hain.",
        "Woh amaanaton aur wadon ka khayal rakhte hain aur apni namazon ki hifazat karte hain.",
        "Yahi log waaris hain jo Firdaus ke waaris honge.",
      ],
    ),
    apply: t(
      [
        "Pray at least one prayer each day with full focus and no rush.",
        "Leave a conversation that turns into gossip or useless talk.",
        "Keep every promise, even small ones.",
      ],
      [
        "Rozana kam az kam ek namaz poori tawajjuh aur itminaan se parhein.",
        "Jo baat cheet gheebat ya fuzool baaton mein badle us se uth jayein.",
        "Har wada poora karein, chahe chhota ho.",
      ],
    ),
    reflect: t(
      "Which quality in this list would most change your life if you improved it?",
      "Is fehrist ki kaun si sifat behtar karne se aap ki zindagi sab se zyada badlegi?",
    ),
    quiz: quiz("23-1",
      ["How do the successful believers pray, according to ayah 2?", "Ayat 2 ke mutabiq kamyaab momin kaise namaz parhte hain?"],
      [["Quickly", "With humility", "Only on Fridays", "Only in public"], ["Jaldi jaldi", "Aajizi se", "Sirf Jumay ko", "Sirf logon ke saamne"]],
      1,
      ["Ayah 2 describes them as humble in their prayer.", "Ayat 2 mein unhein namaz mein aajizi karne wala kaha gaya hai."],
      "Quran 23:1–2"),
  },
  {
    id: "25-63", surah: 25, from: 63, to: 67,
    topics: ["akhlaq", "humility", "worship", "moderation"],
    keywords: t(["servants of the most merciful", "humility", "moderation", "spending"], ["ibad-ur-rahman", "aajizi", "miyana-ravi", "kharch"]),
    why: t(
      "These ayahs begin a beautiful portrait of the servants of the Most Merciful. They show humility in walking, calm in the face of rudeness, night prayer, and balance in spending.",
      "Yeh ayaat Rehman ke bandon ki khoobsurat tasveer ka aaghaz hain. In mein chaal mein aajizi, bad-tameezi par sukoon, raat ki ibadat aur kharch mein tawazun dikhaya gaya hai.",
    ),
    learn: t(
      [
        "They walk on the earth humbly, and when the ignorant address them they reply with peace.",
        "They spend the night prostrating and standing before their Lord.",
        "They ask Allah to turn the punishment of Hell away from them.",
        "When they spend, they are neither wasteful nor stingy, but in between.",
      ],
      [
        "Woh zameen par aajizi se chalte hain, aur jab jaahil un se baat karein to salaam keh dete hain.",
        "Woh raatein apne Rabb ke saamne sajde aur qiyaam mein guzaarte hain.",
        "Woh Allah se dua karte hain ke jahannam ka azaab un se pher de.",
        "Kharch karte waqt na fuzool kharchi karte hain na kanjoosi, balke darmiyani raah.",
      ],
    ),
    apply: t(
      [
        "Answer rude comments with a calm word or silence.",
        "Pray even two short units at night before sleeping.",
        "Review your spending this month: is it balanced?",
      ],
      [
        "Bad-tameez baat ka jawab sukoon wale lafz ya khamoshi se dein.",
        "Sone se pehle raat ko do rakat hi sahi, namaz parhein.",
        "Is mahine apne kharche dekhein: kya woh mutawazin hain?",
      ],
    ),
    reflect: t(
      "How do you usually respond when someone speaks to you rudely?",
      "Jab koi aap se bad-tameezi se baat kare to aap aam taur par kaise jawab dete hain?",
    ),
    quiz: quiz("25-63",
      ["How do the servants of the Most Merciful spend, according to ayah 67?", "Ayat 67 ke mutabiq Rehman ke bande kaise kharch karte hain?"],
      [["Wastefully", "Stingily", "Neither wastefully nor stingily, but in between", "They never spend"], ["Fuzool kharchi se", "Kanjoosi se", "Na fuzool kharchi na kanjoosi, darmiyani raah", "Kabhi kharch nahin karte"]],
      2,
      ["Ayah 67 says they are neither wasteful nor stingy but in between.", "Ayat 67 mein hai ke woh na fuzool kharchi karte hain na kanjoosi, balke darmiyani raah."],
      "Quran 25:67"),
  },
  {
    id: "28-77", surah: 28, from: 77, to: 77,
    topics: ["balance", "akhlaq", "wealth"],
    keywords: t(["balance", "dunya and akhirah", "do good", "corruption"], ["tawazun", "duniya aur aakhirat", "bhalai", "fasaad"]),
    why: t(
      "This ayah is advice given to a wealthy man by his people. It gives a balanced view of wealth: use it for the Hereafter without forgetting your share of this world, and do good as Allah has done good to you.",
      "Yeh ayat ek maaldaar shakhs ko us ki qaum ki naseehat hai. Is mein daulat ke baare mein mutawazin nazariya hai: use aakhirat ke liye istemal karo magar duniya ka hissa na bhoolo, aur bhalai karo jaise Allah ne tum se bhalai ki.",
    ),
    learn: t(
      [
        "Seek the home of the Hereafter through what Allah has given you.",
        "Do not forget your share of this world.",
        "Do good as Allah has done good to you.",
        "Do not seek corruption in the land; Allah does not like those who cause corruption.",
      ],
      [
        "Jo Allah ne tumhein diya hai us ke zariye aakhirat ka ghar talaash karo.",
        "Duniya mein se apna hissa na bhoolo.",
        "Bhalai karo jaise Allah ne tumhare saath bhalai ki.",
        "Zameen mein fasaad na chaaho; Allah fasaad karne walon ko pasand nahin karta.",
      ],
    ),
    apply: t(
      [
        "Use part of your income or skills for good causes.",
        "Enjoy what is lawful without guilt, and without forgetting the Hereafter.",
      ],
      [
        "Apni aamdani ya hunar ka kuch hissa nek kaamon mein lagaein.",
        "Halal cheezon se bina ehsaas-e-jurm faida uthaein, magar aakhirat ko na bhoolein.",
      ],
    ),
    reflect: t(
      "How has Allah done good to you, and how can you pass that good on?",
      "Allah ne aap ke saath kya bhalai ki hai, aur aap woh bhalai aage kaise pohancha sakte hain?",
    ),
  },
  {
    id: "29-2", surah: 29, from: 2, to: 3,
    topics: ["trials", "faith", "patience"],
    keywords: t(["test", "trial", "saying we believe"], ["aazmaish", "imtihaan", "hum imaan laaye"]),
    why: t(
      "These ayahs remind us that saying 'we believe' is followed by tests. Tests are not a sign of being forgotten; they are how truthfulness is made clear.",
      "Yeh ayaat yaad dilaati hain ke 'hum imaan laaye' kehne ke baad aazmaish aati hai. Aazmaish is baat ki nishani nahin ke humein bhula diya gaya; is se sachaai wazeh hoti hai.",
    ),
    learn: t(
      [
        "Do people think they will be left alone saying 'we believe' without being tested?",
        "Those before them were also tested.",
        "Allah will make evident who is truthful and who is lying.",
      ],
      [
        "Kya log samajhte hain ke sirf 'hum imaan laaye' keh dene par chhor diye jayenge aur aazmaye nahin jayenge?",
        "Un se pehle logon ko bhi aazmaya gaya.",
        "Allah zaroor zaahir kar dega ke kaun sacha hai aur kaun jhoota.",
      ],
    ),
    apply: t(
      [
        "When a test comes, see it as part of the path, not a reason to give up.",
        "Prove your faith through steady actions, not only words.",
      ],
      [
        "Jab aazmaish aaye to use raaste ka hissa samjhein, haar maanne ki wajah nahin.",
        "Apna imaan sirf alfaaz se nahin, mustaqil amal se saabit karein.",
      ],
    ),
    reflect: t(
      "What test in your life is showing how true your faith is?",
      "Aap ki zindagi ki kaun si aazmaish dikha rahi hai ke aap ka imaan kitna sacha hai?",
    ),
    quiz: quiz("29-2",
      ["What do these ayahs say about people who say 'we believe'?", "Yeh ayaat 'hum imaan laaye' kehne walon ke baare mein kya kehti hain?"],
      [["They will not be tested", "They will be tested", "They need nothing else", "They will become rich"], ["Un ki aazmaish nahin hogi", "Un ki aazmaish hogi", "Unhein kuch aur nahin chahiye", "Woh ameer ho jayenge"]],
      1,
      ["The ayahs say people will not be left without being tested, as those before them were tested.", "Ayaat mein hai ke log bina aazmaish ke nahin chhore jayenge, jaise pehle logon ko aazmaya gaya."],
      "Quran 29:2–3"),
  },

  // ───────────── 31–39 ─────────────
  {
    id: "31-12", surah: 31, from: 12, to: 19,
    topics: ["parents", "family", "akhlaq", "tawheed", "gratitude", "patience"],
    keywords: t(["luqman", "advice to son", "wisdom", "lower your voice"], ["luqman", "bete ko naseehat", "hikmat", "awaaz neechi"]),
    why: t(
      "These ayahs record the wise advice of Luqman to his son. In a few lines they cover faith, gratitude, parents, accountability, prayer, patience and good manners: a complete guide for raising children.",
      "Yeh ayaat Hazrat Luqman ki apne bete ko hikmat bhari naseehat bayan karti hain. Chand lines mein imaan, shukr, waalidain, jawabdehi, namaz, sabr aur achay akhlaaq sab aa jate hain: bachon ki tarbiyat ki mukammal rahnumai.",
    ),
    learn: t(
      [
        "Be grateful to Allah; do not associate partners with Him, for that is a great wrong.",
        "Be grateful to your parents and accompany them kindly in this world, but do not obey them in associating partners with Allah.",
        "Even a deed the weight of a mustard seed, Allah will bring it forth.",
        "Establish prayer, enjoin good, forbid wrong, be patient, avoid arrogance, walk moderately and lower your voice.",
      ],
      [
        "Allah ka shukr karo; us ke saath kisi ko shareek na karo, yeh bohat bara zulm hai.",
        "Waalidain ka shukr karo aur duniya mein un ke saath bhalai se raho, magar shirk mein un ki baat na maano.",
        "Raai ke daane ke barabar amal bhi ho, Allah use saamne le aayega.",
        "Namaz qaaim karo, neki ka hukm do, buraai se roko, sabr karo, ghuroor se bacho, darmiyani chaal chalo aur awaaz neechi rakho.",
      ],
    ),
    apply: t(
      [
        "Teach children with warmth, as Luqman addressed his son lovingly.",
        "Lower your voice in arguments at home.",
        "Remember that no small deed is lost, good or bad.",
      ],
      [
        "Bachon ko mohabbat se sikhaein, jaise Hazrat Luqman ne pyaar se bete ko mukhatib kiya.",
        "Ghar mein behas ke dauran awaaz neechi rakhein.",
        "Yaad rakhein ke koi chhota amal zaaya nahin hota, acha ho ya bura.",
      ],
    ),
    reflect: t(
      "Which piece of Luqman's advice would you most want to pass on to a child?",
      "Hazrat Luqman ki kaun si naseehat aap sab se zyada kisi bachay tak pohanchana chahenge?",
    ),
    quiz: quiz("31-12",
      ["What did Luqman call associating partners with Allah?", "Hazrat Luqman ne shirk ko kya kaha?"],
      [["A small mistake", "A great wrong", "A personal choice", "A custom"], ["Chhoti si ghalti", "Bohat bara zulm", "Zaati pasand", "Riwaaj"]],
      1,
      ["Ayah 13 says associating partners with Allah is a great wrong.", "Ayat 13 mein hai ke shirk bohat bara zulm hai."],
      "Quran 31:13"),
  },
  {
    id: "33-35", surah: 33, from: 35, to: 35,
    topics: ["faith", "akhlaq", "remembrance", "gender"],
    keywords: t(["men and women", "qualities", "remember allah often"], ["mard aur aurat", "sifaat", "kasrat se zikr"]),
    why: t(
      "This ayah names men and women side by side, quality by quality. It shows that the path of faith and good character is open equally to both.",
      "Yeh ayat mardon aur auraton ka saath saath, sifat ba sifat zikr karti hai. Yeh dikhati hai ke imaan aur achay kirdaar ka raasta dono ke liye barabar khula hai.",
    ),
    learn: t(
      [
        "The ayah names Muslim, believing, devout, truthful, patient and humble men and women.",
        "It names men and women who give charity, fast, guard their chastity and remember Allah often.",
        "Allah has prepared for them forgiveness and a great reward.",
      ],
      [
        "Ayat mein musalmaan, momin, farmabardaar, sachay, sabr karne wale aur aajizi karne wale mardon aur auraton ka zikr hai.",
        "Sadqa dene, roza rakhne, apni hifazat karne aur kasrat se Allah ko yaad karne wale mardon aur auraton ka bhi zikr hai.",
        "Allah ne un ke liye maghfirat aur bara ajr tayyar kar rakha hai.",
      ],
    ),
    apply: t(
      [
        "Pick one quality from the list to work on this month.",
        "Encourage both sons and daughters equally in worship and good character.",
      ],
      [
        "Is fehrist mein se ek sifat chunein aur is mahine us par kaam karein.",
        "Beton aur betiyon dono ki ibadat aur achay kirdaar mein barabar hausla afzai karein.",
      ],
    ),
    reflect: t(
      "Which of the ten qualities in this ayah do you find hardest to keep up?",
      "Is ayat ki das sifaat mein se kaun si aap ke liye qaaim rakhna sab se mushkil hai?",
    ),
  },
  {
    id: "39-53", surah: 39, from: 53, to: 54,
    topics: ["hope", "repentance", "mercy", "forgiveness"],
    keywords: t(["do not despair", "mercy", "forgiveness", "turn back"], ["mayoos na ho", "rehmat", "maghfirat", "rujoo"]),
    why: t(
      "These ayahs are addressed to those who have wronged themselves. They forbid despair of Allah's mercy and call people to turn back to Him before it is too late.",
      "Yeh ayaat un logon se mukhatib hain jinhon ne apne aap par zulm kiya. Yeh Allah ki rehmat se mayoosi se rokti hain aur der hone se pehle us ki taraf lautne ki dawat deti hain.",
    ),
    learn: t(
      [
        "Allah addresses His servants who have wronged themselves: do not despair of Allah's mercy.",
        "Allah forgives sins; He is the Forgiving, the Merciful.",
        "Turn back to your Lord and submit to Him before the punishment comes.",
      ],
      [
        "Allah apne un bandon se farmata hai jinhon ne apni jaanon par zulm kiya: Allah ki rehmat se mayoos na ho.",
        "Allah gunah maaf farmata hai; woh bakhshne wala, meharbaan hai.",
        "Azaab aane se pehle apne Rabb ki taraf lauto aur us ke farmabardaar ban jao.",
      ],
    ),
    apply: t(
      [
        "If guilt is keeping you from Allah, make sincere repentance today.",
        "Never tell someone their mistakes put them beyond Allah's mercy.",
      ],
      [
        "Agar ehsaas-e-gunah aap ko Allah se door rakh raha hai to aaj sachi tauba karein.",
        "Kabhi kisi se na kahein ke us ki ghaltiyan use Allah ki rehmat se door kar chuki hain.",
      ],
    ),
    reflect: t(
      "What is stopping you from turning back to Allah right now?",
      "Is waqt aap ko Allah ki taraf lautne se kya rok raha hai?",
    ),
    quiz: quiz("39-53",
      ["What are those who wronged themselves told in ayah 53?", "Ayat 53 mein apne aap par zulm karne walon se kya kaha gaya?"],
      [["Give up hope", "Do not despair of Allah's mercy", "Wait for others to forgive", "Hide your sins"], ["Umeed chhor do", "Allah ki rehmat se mayoos na ho", "Doosron ki maafi ka intizaar karo", "Apne gunah chhupao"]],
      1,
      ["The ayah says: do not despair of the mercy of Allah.", "Ayat mein hai: Allah ki rehmat se mayoos na ho."],
      "Quran 39:53"),
  },

  // ───────────── 49–65 ─────────────
  {
    id: "49-6", surah: 49, from: 6, to: 6,
    topics: ["knowledge", "akhlaq", "justice", "speech"],
    keywords: t(["verify news", "rumours", "fake news"], ["khabar ki tasdeeq", "afwaah", "jhooti khabar"]),
    why: t(
      "This ayah teaches a rule for every age: when news comes from an unreliable person, verify it first. Acting on unchecked news can harm innocent people.",
      "Yeh ayat har daur ke liye usool deti hai: jab koi naqabil-e-aitbaar shakhs khabar laaye to pehle tasdeeq karo. Bina tasdeeq ki khabar par amal begunah logon ko nuqsaan pohancha sakta hai.",
    ),
    learn: t(
      [
        "If a wrongdoer brings you news, verify it.",
        "Otherwise you may harm a people out of ignorance.",
        "Then you would regret what you have done.",
      ],
      [
        "Agar koi faasiq tumhare paas khabar laaye to us ki tehqeeq kar lo.",
        "Warna tum nadani mein kisi qaum ko nuqsaan pohancha doge.",
        "Phir tumhein apne kiye par pachtana parega.",
      ],
    ),
    apply: t(
      [
        "Check the source before believing or forwarding news.",
        "Hear both sides before judging a family or workplace conflict.",
      ],
      [
        "Kisi khabar ko maanne ya aage bhejne se pehle zariya check karein.",
        "Ghar ya daftar ke jhagre mein faisle se pehle dono taraf ki baat sunein.",
      ],
    ),
    reflect: t(
      "When did acting quickly on unverified news lead to regret?",
      "Kab bina tasdeeq ki khabar par jaldi amal karne se pachtawa hua?",
    ),
    quiz: quiz("49-6",
      ["What should you do when a wrongdoer brings you news?", "Jab koi faasiq khabar laaye to kya karna chahiye?"],
      [["Spread it quickly", "Verify it", "Ignore all news forever", "Believe it fully"], ["Foran phailao", "Tehqeeq karo", "Hamesha har khabar nazar andaaz karo", "Poori tarah maan lo"]],
      1,
      ["The ayah says to verify such news so you do not harm people in ignorance.", "Ayat mein hai ke tehqeeq karo taake nadani mein kisi ko nuqsaan na pohanchao."],
      "Quran 49:6"),
  },
  {
    id: "49-10", surah: 49, from: 10, to: 13,
    topics: ["akhlaq", "brotherhood", "speech", "equality"],
    keywords: t(["brotherhood", "backbiting", "mocking", "suspicion", "nations and tribes"], ["bhaichara", "gheebat", "mazaaq", "badgumaani", "qaumein aur qabeelay"]),
    why: t(
      "These ayahs are a code of conduct for a community. They forbid mocking, name-calling, suspicion, spying and backbiting, and teach that the most honoured person with Allah is the one with the most taqwa.",
      "Yeh ayaat muashray ka zaabta-e-akhlaaq hain. Yeh mazaaq urane, bure naamon, badgumaani, jasoosi aur gheebat se rokti hain, aur sikhaati hain ke Allah ke haan sab se izzat wala woh hai jis mein sab se zyada taqwa ho.",
    ),
    learn: t(
      [
        "The believers are brothers, so make peace between them.",
        "Do not mock one another or call each other by offensive names.",
        "Avoid much suspicion, do not spy and do not backbite.",
        "People were made into nations and tribes to know one another; the most honoured with Allah is the one with most taqwa.",
      ],
      [
        "Momin aapas mein bhai hain, to un ke darmiyan sulah karao.",
        "Ek doosre ka mazaaq na urao aur bure naamon se na pukaaro.",
        "Bohat zyada gumaan se bacho, jasoosi na karo aur gheebat na karo.",
        "Logon ko qaumon aur qabeelon mein is liye banaya ke ek doosre ko pehchaanein; Allah ke haan sab se izzat wala woh hai jo sab se zyada mutaqi ho.",
      ],
    ),
    apply: t(
      [
        "Step in to reconcile two people who have fallen out.",
        "Stop a conversation from turning into backbiting.",
        "Judge people by character, not by family, race or status.",
      ],
      [
        "Do naraaz logon mein sulah karwane ki koshish karein.",
        "Baat cheet ko gheebat mein badalne se rokein.",
        "Logon ko kirdaar se parkhein, khandaan, nasl ya rutbe se nahin.",
      ],
    ),
    reflect: t(
      "Which of the habits forbidden in these ayahs slips into your conversations most easily?",
      "In ayaat mein mana ki gayi aadaton mein se kaun si aap ki baat cheet mein sab se aasani se aa jati hai?",
    ),
    quiz: quiz("49-10",
      ["According to ayah 13, who is most honoured with Allah?", "Ayat 13 ke mutabiq Allah ke haan sab se izzat wala kaun hai?"],
      [["The richest", "The one with the most taqwa", "The one from the best tribe", "The most famous"], ["Sab se ameer", "Sab se zyada taqwa wala", "Sab se achay qabeelay wala", "Sab se mash'hoor"]],
      1,
      ["Ayah 13 says the most honoured with Allah is the one with the most taqwa.", "Ayat 13 mein hai ke Allah ke haan sab se izzat wala sab se zyada mutaqi hai."],
      "Quran 49:13"),
  },
  {
    id: "55-1", surah: 55, from: 1, to: 13,
    topics: ["gratitude", "creation", "justice", "names-of-allah"],
    keywords: t(["ar-rahman", "favours", "balance", "which of the favours"], ["ar-rehman", "naimatein", "meezan", "kaun kaun si naimatein"]),
    why: t(
      "Surah Ar-Rahman opens by listing the gifts of the Most Merciful: the Quran, the ability to speak, the sun and moon, and the balance. Its repeated question asks us to recognise these favours.",
      "Surah Rehman Rehman ke tohfon ki fehrist se shuru hoti hai: Quran, bolne ki salahiyat, sooraj aur chaand, aur meezan. Is ka baar baar aane wala sawal humein in naimaton ko pehchaanne ki dawat deta hai.",
    ),
    learn: t(
      [
        "The Most Merciful taught the Quran, created the human being and taught him clear expression.",
        "The sun and moon move by precise calculation.",
        "He set up the balance, so do not transgress in it; weigh with justice.",
        "The repeated question: which of the favours of your Lord will you deny?",
      ],
      [
        "Rehman ne Quran sikhaya, insaan ko paida kiya aur use bolna sikhaya.",
        "Sooraj aur chaand ek hisaab se chalte hain.",
        "Us ne meezan qaaim ki, to us mein zyadti na karo; insaaf se tolo.",
        "Baar baar aane wala sawal: tum apne Rabb ki kaun kaun si naimaton ko jhutlaoge?",
      ],
    ),
    apply: t(
      [
        "Be fair in every measure: trade, work, and how you treat people.",
        "When you read the repeated question, name a specific favour you have received.",
      ],
      [
        "Har naap tol mein insaaf karein: karobaar, kaam aur logon se sulook mein.",
        "Jab baar baar aane wala sawal parhein to koi khaas naimat yaad karein jo aap ko mili.",
      ],
    ),
    reflect: t(
      "Which favour of your Lord have you been taking for granted?",
      "Apne Rabb ki kaun si naimat ko aap ne maamooli samajh liya hai?",
    ),
    quiz: quiz("55-1",
      ["What do these ayahs say about the balance?", "Yeh ayaat meezan ke baare mein kya kehti hain?"],
      [["Ignore it", "Do not transgress in it; weigh with justice", "It does not matter", "Only kings should use it"], ["Use nazar andaaz karo", "Us mein zyadti na karo; insaaf se tolo", "Is ki koi ahmiyat nahin", "Sirf badshah istemal karein"]],
      1,
      ["Ayahs 8–9 say do not transgress in the balance and establish weight with justice.", "Ayat 8–9 mein hai ke meezan mein zyadti na karo aur insaaf se tolo."],
      "Quran 55:7–9"),
  },
  {
    id: "59-18", surah: 59, from: 18, to: 24,
    topics: ["taqwa", "accountability", "names-of-allah", "quran"],
    keywords: t(["prepare for tomorrow", "self-accounting", "beautiful names"], ["kal ki tayyari", "muhasba", "asma-ul-husna"]),
    why: t(
      "These ayahs ask every soul to look at what it has sent ahead for tomorrow, warn against forgetting Allah, and end with a powerful list of Allah's beautiful names.",
      "Yeh ayaat har jaan se kehti hain ke dekhe us ne kal ke liye kya aage bheja hai, Allah ko bhool jaane se khabardaar karti hain, aur Allah ke khoobsurat naamon ki zabardast fehrist par khatam hoti hain.",
    ),
    learn: t(
      [
        "Be mindful of Allah, and let every soul look at what it has sent ahead for tomorrow.",
        "Do not be like those who forgot Allah, so He made them forget themselves.",
        "If the Quran were sent down on a mountain, it would humble itself out of awe of Allah.",
        "He is Allah: the King, the Holy, the Source of Peace, the Creator, the Fashioner; to Him belong the most beautiful names.",
      ],
      [
        "Allah se daro, aur har jaan dekhe ke us ne kal ke liye kya aage bheja hai.",
        "Un logon jaise na bano jinhon ne Allah ko bhula diya to us ne unhein khud apne aap se ghaafil kar diya.",
        "Agar Quran kisi pahaar par utaara jata to woh Allah ke khauf se jhuk jata.",
        "Woh Allah hai: Badshah, Paak, Salamati dene wala, Paida karne wala, Soorat banane wala; sab achay naam usi ke hain.",
      ],
    ),
    apply: t(
      [
        "End each day with a short self-check: what did I send ahead today?",
        "Learn the meanings of the names in these ayahs and call on Allah by them.",
      ],
      [
        "Har din ke aakhir mein mukhtasar muhasba karein: aaj main ne aage kya bheja?",
        "In ayaat ke naamon ke maani seekhein aur un naamon se Allah ko pukaarein.",
      ],
    ),
    reflect: t(
      "If you looked at what you sent ahead this week, what would you find?",
      "Agar aap is hafte aage bheje gaye amal ko dekhein to kya paayenge?",
    ),
    quiz: quiz("59-18",
      ["What does ayah 18 ask every soul to look at?", "Ayat 18 har jaan ko kya dekhne ko kehti hai?"],
      [["Its wealth", "What it has sent ahead for tomorrow", "Other people's faults", "Its family tree"], ["Apni daulat", "Jo us ne kal ke liye aage bheja", "Doosron ki ghaltiyan", "Apna shajra"]],
      1,
      ["Ayah 18 says let every soul look at what it has sent ahead for tomorrow.", "Ayat 18 mein hai ke har jaan dekhe us ne kal ke liye kya aage bheja."],
      "Quran 59:18"),
  },
  {
    id: "65-2", surah: 65, from: 2, to: 3,
    topics: ["trust", "taqwa", "family", "provision"],
    keywords: t(["way out", "provision", "tawakkul", "sufficient"], ["nikalne ka raasta", "rizq", "tawakkul", "kaafi"]),
    why: t(
      "These ayahs come within guidance on family matters and ask for fairness and just witnesses. They contain a promise of hope: whoever is mindful of Allah, He makes a way out for them, and whoever relies on Allah, He is enough.",
      "Yeh ayaat khaandani maamlaat ki hidayat ke darmiyan aati hain aur insaaf aur aadil gawahon ka kehti hain. In mein umeed ka wada hai: jo Allah se dare us ke liye woh raasta nikaal deta hai, aur jo Allah par bharosa kare us ke liye woh kaafi hai.",
    ),
    learn: t(
      [
        "Either keep together on good terms or part on good terms, and bring just witnesses.",
        "Whoever is mindful of Allah, He makes a way out for them and provides from where they do not expect.",
        "Whoever relies on Allah, He is sufficient for them.",
        "Allah has set a measure for everything.",
      ],
      [
        "Ya to bhale tareeqay se saath raho ya bhale tareeqay se alag ho jao, aur aadil gawah banao.",
        "Jo Allah se dare, Allah us ke liye nikalne ka raasta bana deta hai aur wahan se rizq deta hai jahan ka gumaan bhi na ho.",
        "Jo Allah par bharosa kare, Allah us ke liye kaafi hai.",
        "Allah ne har cheez ka ek andaaza muqarrar kar rakha hai.",
      ],
    ),
    apply: t(
      [
        "In family disputes, stay fair and decent even when parting ways.",
        "When stuck, hold on to taqwa and keep trying; trust Allah to open a way.",
      ],
      [
        "Khaandani jhagron mein, alag hote waqt bhi insaaf aur shaistagi qaaim rakhein.",
        "Jab raasta band lage to taqwa par qaaim rahein aur koshish jaari rakhein; Allah par bharosa rakhein ke woh raasta kholega.",
      ],
    ),
    reflect: t(
      "Where do you feel stuck right now, and what would taqwa look like in that situation?",
      "Is waqt aap kahan phanse hue mehsoos karte hain, aur us haalat mein taqwa kaisa hoga?",
    ),
    quiz: quiz("65-2",
      ["What does ayah 3 say about the one who relies on Allah?", "Ayat 3 Allah par bharosa karne wale ke baare mein kya kehti hai?"],
      [["He is sufficient for them", "They must rely on people too", "They will never be tested", "Nothing"], ["Allah us ke liye kaafi hai", "Use logon par bhi bharosa karna hoga", "Us ki kabhi aazmaish nahin hogi", "Kuch nahin"]],
      0,
      ["Ayah 3 says whoever relies on Allah, He is sufficient for them.", "Ayat 3 mein hai ke jo Allah par bharosa kare Allah us ke liye kaafi hai."],
      "Quran 65:3"),
  },

  // ───────────── Short surahs ─────────────
  {
    id: "93-1", surah: 93, from: 1, to: 11,
    topics: ["hope", "gratitude", "orphans", "charity"],
    keywords: t(["ad-duha", "not forsaken", "orphan", "proclaim blessings"], ["ad-duha", "chhoda nahin", "yateem", "naimat ka zikr"]),
    why: t(
      "Surah Ad-Duha is a message of comfort: your Lord has not abandoned you. It reminds the Prophet of how Allah cared for him and turns that care into duties towards the orphan and the one who asks.",
      "Surah Duha tasalli ka paighaam hai: tumhare Rabb ne tumhein nahin chhoda. Yeh Nabi ko yaad dilaati hai ke Allah ne un ka kaise khayal rakha, aur us khayal ko yateem aur saail ke huqooq mein badal deti hai.",
    ),
    learn: t(
      [
        "Your Lord has not abandoned you, nor is He displeased.",
        "What comes later will be better than what came before.",
        "Allah found him an orphan and sheltered him, in need of guidance and guided him, in need and enriched him.",
        "So do not be harsh with the orphan, do not turn away the one who asks, and speak of your Lord's blessings.",
      ],
      [
        "Tumhare Rabb ne na tumhein chhoda hai na woh naraaz hai.",
        "Baad ka waqt pehle se behtar hoga.",
        "Allah ne unhein yateem paaya to thikana diya, rahnumai ka talabgaar paaya to raah dikhaai, zaroorat mand paaya to ghani kar diya.",
        "To yateem par sakhti na karo, saail ko na jhirko, aur apne Rabb ki naimaton ka zikr karo.",
      ],
    ),
    apply: t(
      [
        "In low moments, remember that Allah has not abandoned you.",
        "Support an orphan or someone who asks for help.",
        "Speak about Allah's blessings in your life with gratitude.",
      ],
      [
        "Mayoosi ke lamhon mein yaad rakhein ke Allah ne aap ko nahin chhoda.",
        "Kisi yateem ya madad maangne wale ka saath dein.",
        "Apni zindagi mein Allah ki naimaton ka shukr ke saath zikr karein.",
      ],
    ),
    reflect: t(
      "Looking back, how did Allah carry you through a time you thought you were alone?",
      "Peeche dekhein: Allah ne aap ko us waqt kaise sambhala jab aap samajhte the ke aap akele hain?",
    ),
    quiz: quiz("93-1",
      ["What does Surah Ad-Duha say about the one who asks?", "Surah Duha maangne wale ke baare mein kya kehti hai?"],
      [["Turn him away", "Do not turn him away", "Ask him to pay", "Ignore him"], ["Use jhirak do", "Use na jhirko", "Us se paise maango", "Nazar andaaz karo"]],
      1,
      ["Ayah 10 says do not turn away the one who asks.", "Ayat 10 mein hai ke saail ko na jhirko."],
      "Quran 93:10"),
  },
  {
    id: "94-1", surah: 94, from: 1, to: 8,
    topics: ["hope", "patience", "ease", "worship"],
    keywords: t(["ash-sharh", "with hardship comes ease", "relief"], ["alam nashrah", "mushkil ke saath aasani", "rahat"]),
    why: t(
      "Surah Ash-Sharh repeats one of the most comforting lines in the Quran: with hardship comes ease. It also teaches what to do once a task is done: keep striving and turn to your Lord.",
      "Surah Alam Nashrah Quran ki sab se tasalli bakhsh baaton mein se ek dohraati hai: mushkil ke saath aasani hai. Yeh yeh bhi sikhaati hai ke kaam khatam ho to kya karo: mehnat jaari rakho aur apne Rabb ki taraf mutawajjeh raho.",
    ),
    learn: t(
      [
        "Allah expanded the Prophet's chest, removed his burden and raised his mention.",
        "With hardship comes ease; it is said twice.",
        "When you are free, keep striving, and turn to your Lord with longing.",
      ],
      [
        "Allah ne Nabi ka seena khola, un ka bojh utaara aur un ka zikr buland kiya.",
        "Mushkil ke saath aasani hai; yeh do baar farmaya gaya.",
        "Jab faarigh ho to mehnat mein lag jao, aur apne Rabb ki taraf raghbat karo.",
      ],
    ),
    apply: t(
      [
        "During hardship, remind yourself that ease comes with it.",
        "After finishing one task, move to the next good work instead of wasting time.",
      ],
      [
        "Mushkil mein khud ko yaad dilaein ke us ke saath aasani hai.",
        "Ek kaam khatam kar ke waqt zaaya karne ke bajaye agle nek kaam mein lag jayein.",
      ],
    ),
    reflect: t(
      "What ease have you found inside a hardship you went through?",
      "Kisi guzri hui mushkil ke andar aap ko kaun si aasani mili?",
    ),
    quiz: quiz("94-1",
      ["What comes with hardship, according to this surah?", "Is surah ke mutabiq mushkil ke saath kya hai?"],
      [["More hardship", "Ease", "Nothing", "Punishment"], ["Mazeed mushkil", "Aasani", "Kuch nahin", "Saza"]],
      1,
      ["Ayahs 5–6 say twice that with hardship comes ease.", "Ayat 5–6 mein do baar hai ke mushkil ke saath aasani hai."],
      "Quran 94:5–6"),
  },
  {
    id: "103-1", surah: 103, from: 1, to: 3,
    topics: ["time", "faith", "patience", "good-deeds"],
    keywords: t(["al-asr", "time", "loss", "truth and patience"], ["al-asr", "waqt", "khasara", "haq aur sabr"]),
    why: t(
      "Surah Al-Asr is only three ayahs, yet it describes the whole way to avoid loss. Swearing by time, it says all people are in loss except those with four qualities.",
      "Surah Asr sirf teen ayaat hai, phir bhi khasaray se bachne ka poora raasta batati hai. Waqt ki qasam kha kar kehti hai ke sab insaan khasaray mein hain siwaye un ke jin mein chaar sifaat hon.",
    ),
    learn: t(
      [
        "By time, humanity is in loss.",
        "Except those who believe and do righteous deeds.",
        "And who encourage one another to the truth and to patience.",
      ],
      [
        "Zamane ki qasam, insaan khasaray mein hai.",
        "Siwaye un ke jo imaan laaye aur nek amal kiye.",
        "Aur ek doosre ko haq aur sabr ki talqeen karte rahe.",
      ],
    ),
    apply: t(
      [
        "Plan your day so time goes to faith and good deeds.",
        "Keep friends who remind you of truth and patience, and be that friend to others.",
      ],
      [
        "Apne din ki mansooba bandi karein taake waqt imaan aur nek amal mein lage.",
        "Aise dost rakhein jo haq aur sabr ki yaad dilaein, aur khud bhi doosron ke liye aisa dost banein.",
      ],
    ),
    reflect: t(
      "Where did most of your time go yesterday, and was it loss or gain?",
      "Kal aap ka zyada waqt kahan gaya, aur kya woh khasara tha ya faida?",
    ),
    quiz: quiz("103-1",
      ["Who is NOT in loss according to Surah Al-Asr?", "Surah Asr ke mutabiq kaun khasaray mein nahin?"],
      [["Those who gather wealth", "Those who believe, do good and urge truth and patience", "Those who sleep early", "Everyone"], ["Jo maal jama karte hain", "Jo imaan laaye, nek amal kiye aur haq aur sabr ki talqeen ki", "Jo jaldi sote hain", "Har koi"]],
      1,
      ["The surah excepts those who believe, do righteous deeds and urge one another to truth and patience.", "Surah mein un ko alag kiya gaya jo imaan laaye, nek amal kiye aur haq aur sabr ki talqeen ki."],
      "Quran 103:1–3"),
  },
  {
    id: "107-1", surah: 107, from: 1, to: 7,
    topics: ["orphans", "charity", "prayer", "sincerity"],
    keywords: t(["al-maun", "orphan", "feeding the poor", "showing off", "small kindness"], ["al-maun", "yateem", "miskeen ko khana", "dikhawa", "chhoti madad"]),
    why: t(
      "Surah Al-Ma'un links faith with how we treat the weak. It describes people who push away the orphan, do not encourage feeding the poor, are careless about prayer, show off and hold back even small help.",
      "Surah Maoon imaan ko kamzoron se sulook ke saath jorti hai. Is mein un logon ka zikr hai jo yateem ko dhakke dete hain, miskeen ko khana khilane par nahin ubhaarte, namaz se ghaafil hain, dikhawa karte hain aur chhoti si madad bhi rok lete hain.",
    ),
    learn: t(
      [
        "The one who denies the Judgement is the one who pushes away the orphan.",
        "He does not encourage feeding the poor.",
        "Woe to those who are heedless of their prayer and who only show off.",
        "They withhold even small acts of help.",
      ],
      [
        "Jo Roz-e-Jaza ko jhutlata hai wahi yateem ko dhakke deta hai.",
        "Woh miskeen ko khana khilane par nahin ubhaarta.",
        "Afsos un namaziyon par jo apni namaz se ghaafil hain aur sirf dikhawa karte hain.",
        "Woh chhoti chhoti madad bhi rok lete hain.",
      ],
    ),
    apply: t(
      [
        "Encourage others to feed the hungry, and do it yourself.",
        "Lend everyday items and help freely to neighbours.",
        "Pray for Allah, not to be seen.",
      ],
      [
        "Doosron ko bhookon ko khana khilane par ubhaarein aur khud bhi khilaein.",
        "Parosiyon ko rozmarra ki cheezein aur madad khule dil se dein.",
        "Namaz Allah ke liye parhein, dikhane ke liye nahin.",
      ],
    ),
    reflect: t(
      "What small help have you held back recently that cost you almost nothing to give?",
      "Haal hi mein aap ne kaun si chhoti madad rok li jis ka dena aap ke liye kuch mushkil na tha?",
    ),
  },
  {
    id: "112-1", surah: 112, from: 1, to: 4,
    topics: ["tawheed", "names-of-allah"],
    keywords: t(["al-ikhlas", "oneness", "ahad", "samad"], ["al-ikhlaas", "tauheed", "ahad", "samad"]),
    why: t(
      "Surah Al-Ikhlas is a short and complete statement of who Allah is. In four ayahs it affirms His oneness and denies anything that would make Him like His creation.",
      "Surah Ikhlaas is baat ka mukhtasar aur mukammal bayan hai ke Allah kaun hai. Chaar ayaat mein us ki wahdaniyat ka iqraar hai aur har us cheez ki nafi hai jo use makhlooq jaisa banaye.",
    ),
    learn: t(
      [
        "Allah is One.",
        "Allah is the Eternal Refuge, whom all depend on.",
        "He does not beget, nor was He begotten.",
        "There is none comparable to Him.",
      ],
      [
        "Allah ek hai.",
        "Allah be-niyaaz hai, sab us ke mohtaaj hain.",
        "Na us ki koi aulaad hai na woh kisi ki aulaad hai.",
        "Koi us ke barabar nahin.",
      ],
    ),
    apply: t(
      [
        "Teach this surah and its meaning to children as their first lesson on Allah.",
        "When you need something, remember that all depend on Allah and He depends on no one.",
      ],
      [
        "Bachon ko yeh surah aur is ka matlab Allah ke baare mein pehle sabaq ke taur par sikhaein.",
        "Jab kuch chahiye ho to yaad karein ke sab Allah ke mohtaaj hain aur woh kisi ka mohtaaj nahin.",
      ],
    ),
    reflect: t(
      "What changes in your heart when you truly believe that all depend on Allah alone?",
      "Jab aap waqai maan lete hain ke sab sirf Allah ke mohtaaj hain to dil mein kya badalta hai?",
    ),
    quiz: quiz("112-1",
      ["What does ayah 4 of Al-Ikhlas say?", "Surah Ikhlaas ki ayat 4 kya kehti hai?"],
      [["There is none comparable to Him", "He has many partners", "He needs help", "He has a family"], ["Koi us ke barabar nahin", "Us ke kai shareek hain", "Use madad chahiye", "Us ka khandaan hai"]],
      0,
      ["Ayah 4 says there is none comparable to Him.", "Ayat 4 mein hai ke koi us ke barabar nahin."],
      "Quran 112:4"),
  },
  {
    id: "113-1", surah: 113, from: 1, to: 5,
    topics: ["protection", "dua", "trust"],
    keywords: t(["al-falaq", "refuge", "envy", "darkness"], ["al-falaq", "panaah", "hasad", "andhera"]),
    why: t(
      "Surah Al-Falaq teaches us to seek refuge in the Lord of daybreak from harms we often cannot see or control. It turns fear into a habit of turning to Allah.",
      "Surah Falaq sikhaati hai ke subah ke Rabb ki panaah maango un nuqsaanaat se jinhein hum aksar dekh ya rok nahin sakte. Yeh khauf ko Allah ki taraf rujoo ki aadat mein badal deti hai.",
    ),
    learn: t(
      [
        "Seek refuge in the Lord of daybreak.",
        "From the evil of what He created and the evil of darkness when it settles.",
        "From the evil of those who blow on knots.",
        "From the evil of an envier when he envies.",
      ],
      [
        "Subah ke Rabb ki panaah maango.",
        "Us ki makhlooq ke shar se aur andheri raat ke shar se jab woh chha jaye.",
        "Girhon mein phoonkne walon ke shar se.",
        "Hasad karne wale ke shar se jab woh hasad kare.",
      ],
    ),
    apply: t(
      [
        "Recite this surah when you feel afraid or uneasy.",
        "Guard your own heart from envy, since the surah names envy as a harm.",
      ],
      [
        "Jab darr ya bechaini ho to yeh surah parhein.",
        "Apne dil ko hasad se bachaein, kyunke surah mein hasad ko nuqsaan bataya gaya hai.",
      ],
    ),
    reflect: t(
      "What fear do you carry that you have not yet handed over to Allah?",
      "Aap kaun sa darr uthaye hue hain jo abhi tak Allah ke supurd nahin kiya?",
    ),
    quiz: quiz("113-1",
      ["In whom does Surah Al-Falaq teach us to seek refuge?", "Surah Falaq kis ki panaah maangna sikhaati hai?"],
      [["The Lord of daybreak", "Our friends", "Our wealth", "The night"], ["Subah ke Rabb ki", "Doston ki", "Apni daulat ki", "Raat ki"]],
      0,
      ["Ayah 1 says: seek refuge in the Lord of daybreak.", "Ayat 1 mein hai: subah ke Rabb ki panaah maango."],
      "Quran 113:1"),
  },
  {
    id: "114-1", surah: 114, from: 1, to: 6,
    topics: ["protection", "dua", "heart"],
    keywords: t(["an-nas", "whisperer", "refuge", "lord of mankind"], ["an-naas", "waswasa", "panaah", "insaanon ka Rabb"]),
    why: t(
      "Surah An-Nas, the last surah of the Quran, teaches us to seek refuge from the whisperer who puts evil suggestions into hearts. It calls on Allah by three titles: Lord, King and God of mankind.",
      "Surah Naas, Quran ki aakhri surah, sikhaati hai ke us waswasa daalne wale se panaah maango jo dilon mein buray khayal daalta hai. Is mein Allah ko teen sifaat se pukaara gaya hai: insaanon ka Rabb, Badshah aur Maabood.",
    ),
    learn: t(
      [
        "Seek refuge in the Lord of mankind, the King of mankind, the God of mankind.",
        "From the evil of the whisperer who withdraws.",
        "Who whispers into the hearts of people, from among jinn and people.",
      ],
      [
        "Insaanon ke Rabb, insaanon ke Badshah, insaanon ke Maabood ki panaah maango.",
        "Waswasa daal kar peechay hat jaane wale ke shar se.",
        "Jo logon ke dilon mein waswasa daalta hai, jinnon mein se ho ya insaanon mein se.",
      ],
    ),
    apply: t(
      [
        "When bad thoughts or doubts come, recite this surah and seek refuge in Allah.",
        "Be careful of people whose words push you towards wrong.",
      ],
      [
        "Jab bure khayal ya shak aayein to yeh surah parh kar Allah ki panaah maangein.",
        "Un logon se hoshiyaar rahein jin ki baatein aap ko ghalat ki taraf dhakelti hain.",
      ],
    ),
    reflect: t(
      "Which recurring whisper or doubt do you most need protection from?",
      "Kaun sa baar baar aane wala waswasa ya shak hai jis se aap ko sab se zyada hifazat chahiye?",
    ),
    quiz: quiz("114-1",
      ["According to Surah An-Nas, the whisperer can be from among whom?", "Surah Naas ke mutabiq waswasa daalne wala kin mein se ho sakta hai?"],
      [["Only animals", "Jinn and people", "Only angels", "Only strangers"], ["Sirf janwaron mein se", "Jinnon aur insaanon mein se", "Sirf farishton mein se", "Sirf ajnabiyon mein se"]],
      1,
      ["Ayah 6 says the whisperer is from among jinn and people.", "Ayat 6 mein hai ke waswasa daalne wala jinnon aur insaanon mein se hota hai."],
      "Quran 114:6"),
  },
];

export const lessonFor = (surah: number, from: number, to: number) => LESSONS.find((l) => l.surah === surah && l.from <= to && l.to >= from);
