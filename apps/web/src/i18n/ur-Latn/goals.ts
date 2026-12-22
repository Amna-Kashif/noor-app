import type { Dict } from "../types";
export const goals: Dict<"goals"> = {
  p_quran: "Quran parhein", p_tafseer: "Tafseer parhein", p_name: "Allah ka aik naam seekhein", p_prophet: "Kisi Nabi ka naam seekhein ya dohrayein",
  p_azkarMorning: "Subah ke azkar", p_azkarEvening: "Shaam ke azkar", p_salah: "Namaz parhein", p_hadith: "Aik hadees parhein", p_dua: "Zaati dua mangein",
  p_charity: "Sadaqah dein ya koi nek kaam karein", p_reflect: "Kisi Islami sabaq par ghaur karein", p_memorize: "Kuch yaad karein ya dohrayein", p_gratitude: "Shukr ki diary likhein",

  // page
  title: "Rozana Ahdaf", subtitle: "Chhote, mustaqil qadam — apni raftaar se.", hijriSuffix: "Hijri", loading: "Aap ke goals load ho rahe hain…",
  tabsLabel: "Rozana Ahdaf ke hissay", tabToday: "Aaj", tabProgress: "Taraqqi", tabReflect: "Ghaur o fikr",

  // today
  todayRing: "aaj", ringSummary: "{total} mein se {met} rozana goals", ringEmpty: "Aaj ka din yahan dekhne ke liye koi rozana goal shamil karein.",
  allDone: "Aaj ke tamam rozana goals mukammal ho gaye. Allah qubool farmaye.", partway: "Har qadam qeemti hai.", notYet: "Naya din — jo sab se aasaan lage us se shuru karein.",
  done_0: "Bohat khoob — Allah qubool farmaye.", done_1: "Aik aur nek kaam, alhamdulillah.", done_2: "Shabash. Aahista aur mustaqil.", done_3: "Allah is mein barkat de.",
  hadithParaphrase: "Nabi Kareem ﷺ ne sikhaya ke Allah ko sab se zyada pasand woh amal hain jo pabandi se kiye jayein, chahe thore hon.",
  hadithRef: "Sahih Bukhari 6464 (mafhoom)", missedNote: "Koi din reh gaya? Bas dobara shuru kar lein.",
  rhythm_daily: "{n} din ka silsila", rhythm_weekly: "{n} hafte ka silsila", rhythm_monthly: "{n} mahine ka silsila", best: "behtareen {n}",
  freq_daily: "Rozana", freq_weekly: "Haftawar", freq_monthly: "Mahana",
  per_daily: "aaj", per_weekly: "is hafte", per_monthly: "is mahine",
  progressOf: "{period} {target} mein se {done} {unit}", unit_times: "baar", unit_prayers: "namazein",
  increase: "{title} mein aik barhayein", decrease: "{title} mein se aik kam karein", countLabel: "Is din {count} darj",
  openSection: "Kholein", openSectionFor: "{title} ka hissa kholein", reminderAt: "Yaad dehani {time}",
  note: "Note", noteFor: "{title} ke liye note", notePlaceholder: "Koi khayal, koi ehsaas, kuch yaad rakhne ke liye…", noteSaved: "Note mehfooz ho gaya",
  emptyTitle: "Apna safar shuru karein", emptyBody: "Kuch chhote goals chunein jo aap nibha sakein. Inhein kabhi bhi badal sakte hain.",
  startRecommended: "Tajweez karda goals se shuru karein", recommendedList: "Shamil honge: {list}", orPick: "Ya khud chunein",
  addGoal: "Goal shamil karein", suggestions: "Tajaweez", custom: "Apna goal", added: "Shamil hai", add: "Shamil karein",
  addPreset: "{title} shamil karein", suggestedForYou: "Aap ke liye", recommended: "Tajweez karda",
  manage: "Goals sambhalein", manageDone: "Ho gaya", paused: "Ruke hue", pausedHint: "Ruke hue goals aaram se intezar karte hain — jab chahein dobara shuru karein.",

  // goal form
  fTitle: "Goal", fTitlePh: "Maslan: kisi rishtedaar ko call karein", fFrequency: "Kitni dafa", fTarget: "Hadaf", fTargetHint: "Har muddat mein kitni baar",
  fUnit: "Ikaai", fUnitPh: "baar", fReminder: "Yaad dehani ka waqt (ikhtiyari)", fReminderHint: "Goal par aik narm ishara ban kar nazar aata hai.",
  presetTitleLocked: "Is tajweez karda goal ka naam aap ki zabaan ke mutabiq badalta hai.",
  err_required: "Baraye meherbani ise bharein.", err_tooLong: "Yeh thora lamba hai.", err_range: "1 se 10,000 tak poora number likhein.", err_time: "Waqt is tarah likhein: 06:30.",
  createGoal: "Goal shamil karein", saveGoal: "Mehfooz karein", cancel: "Rehne dein",
  edit: "Tabdeel", editGoal: "{title} tabdeel karein", delete: "Hatayein", deleteGoal: "{title} hatayein",
  confirmDelete: "Yeh goal aur is ki tareekh hata dein? Yeh wapas nahi ho sakta.", confirmYes: "Haan, hata dein", keep: "Rehne dein",
  pause: "Rokein", resume: "Dobara shuru", pauseGoal: "{title} rokein", resumeGoal: "{title} dobara shuru karein",
  moveUp: "{title} ko upar karein", moveDown: "{title} ko neeche karein",

  // progress
  thisWeek: "Is hafte", thisMonth: "Is mahine", daysOf: "{total} mein se {met} din", weeksOf: "{total} mein se {met} hafte", countOf: "{met}/{total}",
  calendar: "Mahine par aik nazar", prevMonth: "Pichhla mahina", nextMonth: "Agla mahina",
  calendarHint: "Kisi din par tap karke use dekhein ya update karein. Guzre dinon ko baad mein darj karna bilkul theek hai.",
  legendLess: "Kam", legendMore: "Zyada", calendarDay: "{date}: {summary}", noDaily: "koi rozana goal nahi", future: "aane wala",
  dayRatio: "{total} mein se {met} rozana goals", futureDay: "Yeh din abhi aaya nahi.", closeDay: "Din band karein",
  history: "Pichhle 12 hafte", historyHint: "Har hafte poore hone wale goals ka hissa (rozana aur haftawar).", weekOf: "{date} ka hafta: {pct}%",
  noGoalsProgress: "Goal shamil karne ke baad aap ki taraqqi yahan nazar aayegi.",

  // reflect
  kindLabel: "Kis qisam ki tehreer", kind_gratitude: "Shukr", kind_reflection: "Ghaur o fikr", kind_dua: "Dua", todaysPrompt: "Aaj ka sawal",
  prompt_gratitude_0: "Aaj ki koi aik naimat likhein jo shayad nazar se reh jati.",
  prompt_gratitude_1: "Aaj kis ne aap ka din thora aasaan kiya? Un ke liye Allah ka shukr ada karein.",
  prompt_gratitude_2: "Apni sehat ya jism ki kis baat par aap shukr guzaar hain?",
  prompt_gratitude_3: "Aaj kis chhoti si rahat ka lutf uthaya?",
  prompt_reflection_0: "Is hafte apne deen ke baare mein kya naya seekha?",
  prompt_reflection_1: "Aaj kis lamhe aap ne khud ko Allah ke sab se qareeb mehsoos kiya?",
  prompt_reflection_2: "Aaj kis cheez ne nek kaam aasaan banaya — aur use dobara kaise karein?",
  prompt_reflection_3: "Aap kal ka din narmi se kaisa dekhna chahte hain?",
  prompt_dua_0: "Aaj apne alfaaz mein Allah se kya mangna chahte hain?",
  prompt_dua_1: "Apni dua mein kis ko yaad rakhna chahte hain?",
  prompt_dua_2: "Koi fikr hai jo aap Allah ke supurd karna chahte hain?",
  prompt_dua_3: "Apne ghar walon aur apni community ke liye kya mangenge?",
  reflectPh: "Apne alfaaz mein khul kar likhein.", reflectPrivacy: "Aap ke account mein mehfooz aur aap ke devices par sync hota hai.",
  saveEntry: "Mehfooz karein", entrySaved: "Mehfooz ho gaya. Waqt nikalne ka shukriya.", entryEmpty: "Pehle kuch alfaaz likhein.", entryTooLong: "Baraye meherbani 10,000 huroof se kam rakhein.",
  previous: "Pichhli tehreerein", noEntries: "Aap ki tehreerein yahan nazar aayengi.", filterAll: "Sab",
  deleteEntry: "Tehreer hatayein", confirmDeleteEntry: "Yeh tehreer hata dein? Yeh wapas nahi ho sakti.",

  // settings
  settings: "Safar ki settings", grace: "Reh jaane wale din", graceHint: "Kisi bhi 7 mein kitne din reh jayein to bhi silsila dobara shuru na ho.",
  grace_0: "Koi chhoot nahi", grace_1: "1 aaram ka din", grace_2: "2 aaram ke din",
  resetLogs: "Kisi goal ki tareekh saaf karein", resetPick: "Goal chunein", resetBtn: "Tareekh saaf karein", confirmReset: "“{title}” ke tamam darj din saaf kar dein? Yeh wapas nahi ho sakta.", resetDone: "Tareekh saaf ho gayi.",
  pauseAll: "Tamam goals rokein", resumeAll: "Tamam goals dobara shuru karein",
  reminders: "Yaad dehani ke baare mein",
  remindersBody: "Yaad dehani ka waqt aap ke goals par aik narm ishare ki tarah nazar aata hai. Noor ki notifications abhi sirf namaz ke auqaat, sehri aur iftar ke liye hain, aur web par sirf tab aati hain jab app khuli ho ya background mein chal rahi ho. Goals ki yaad dehani abhi notification nahi bhejti.",
  notifSettings: "Notification settings",
  personal: "Aap ke liye tajaweez", personalBody: "Aap ki chuni hui dilchaspiyon ki buniyad par:", personalNone: "Zaati tajaweez ke liye Settings mein dilchaspiyan chunein.",
  allAdded: "Aap ne apni dilchaspiyon ki tamam tajaweez shamil kar li hain.",
};
