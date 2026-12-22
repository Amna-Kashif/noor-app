/**
 * Curated reminders. Every entry carries its source reference and grading.
 * English renderings are paraphrased translations — verify wording against the
 * cited collection before publishing new entries (see docs/CONTENT.md).
 * Quranic text is NEVER stored here: it is always fetched from a Quran data source.
 */
export interface Reminder { id: string; text: string; reference: string; grading: string; arabic?: string }

export const REMINDERS: Reminder[] = [
  { id: "r1", text: "Whoever fasts Ramadan out of faith and seeking reward, his previous sins will be forgiven.", reference: "Sahih al-Bukhari 38; Sahih Muslim 760", grading: "Sahih (agreed upon)" },
  { id: "r2", text: "Take suhoor, for in suhoor there is blessing.", reference: "Sahih al-Bukhari 1923; Sahih Muslim 1095", grading: "Sahih (agreed upon)" },
  { id: "r3", text: "The fasting person has two moments of joy: when he breaks his fast, and when he meets his Lord.", reference: "Sahih al-Bukhari 1904; Sahih Muslim 1151", grading: "Sahih (agreed upon)" },
  { id: "r4", text: "When Ramadan comes, the gates of Paradise are opened, the gates of Hell are closed, and the devils are chained.", reference: "Sahih al-Bukhari 1899; Sahih Muslim 1079", grading: "Sahih (agreed upon)" },
  { id: "r5", text: "Seek Laylat al-Qadr in the odd nights of the last ten nights of Ramadan.", reference: "Sahih al-Bukhari 2017", grading: "Sahih" },
  { id: "r6", text: "Whoever does not give up false speech and acting upon it, Allah has no need of him giving up his food and drink.", reference: "Sahih al-Bukhari 1903", grading: "Sahih" },
  { id: "r7", text: "Whoever gives a fasting person something to break his fast with will have a reward like his, without reducing the fasting person's reward at all.", reference: "Jami at-Tirmidhi 807", grading: "Sahih (as graded by al-Albani)" },
  { id: "r8", text: "The best of you are those who learn the Quran and teach it.", reference: "Sahih al-Bukhari 5027", grading: "Sahih" },
  { id: "r9", text: "Smiling at your brother is charity.", reference: "Jami at-Tirmidhi 1956", grading: "Sahih (as graded by al-Albani)" },
  { id: "r10", text: "Whoever stands in prayer during the nights of Ramadan out of faith and seeking reward, his previous sins will be forgiven.", reference: "Sahih al-Bukhari 37; Sahih Muslim 759", grading: "Sahih (agreed upon)" },
];

export function reminderForDay(d: Date): Reminder {
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
  return REMINDERS[day % REMINDERS.length];
}
