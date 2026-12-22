import type { Dict } from "../types";

export const quiz: Dict<"quiz"> = {
  title: "Ilmi Quiz", subtitle: "Jo seekha hai usay parkhein. Har jawab ke saath wazahat aur hawala diya jata hai.",
  daily: "Rozana chunauti", dailyText: "10 mila-jula sawal, aaj sab ke liye ek jaise.", dailyDone: "Aaj mukammal: {a} / {b}. Naye sawalon ke liye kal aayein.", dailyRetry: "Dobara khelein",
  catNames: "Asma-e-Husna", catProphets: "Anbiya", catCalendar: "Islami calendar", catTafseer: "Tafseer ke sabaq",
  catNamesText: "99 naamon aur unke mafhoom, 99 Names dataset se.", catProphetsText: "Anbiya ke qisse aur naam, app mein maujood Quran ke hawalon ki bunyad par.", catCalendarText: "Mahine, waqiyat aur rozon ke din, tasdeeq shuda hawalon ke saath.", catTafseerText: "Aise sawal jin ka jawab ayaat ke matn se seedha milta hai.",
  questions: "{n} sawal", noneYet: "Yahan abhi koi sawal maujood nahi.", start: "Shuru karein",
  question: "Sawal {a} / {b}", check: "Jawab dekhein", next: "Agla sawal", finish: "Nateeja dekhein", correct: "Durust", incorrect: "Durust nahi", explanation: "Wazahat", sourceLabel: "Hawala",
  resultTitle: "Aap ka nateeja", resultLine: "Aap ne {b} mein se {a} durust jawab diye.", resultKind: "Har koshish seekhne ka ek qadam hai — ghalat jawab narmi se dohrane ke liye shamil kar liye jaate hain.", again: "Dobara koshish karein", back: "Quiz par wapas",
  history: "Haal ke nateeje", noHistory: "Abhi koi quiz nahi diya.", draftNote: "Roman Urdu sawalat musawwada hain, jin ka jaiza nahi liya gaya.",
};
