import type { Prophet } from "./prophet-types";
import { PROPHETS_A } from "./prophets-a";
import { PROPHETS_B } from "./prophets-b";

export type { Prophet, Beat, QRef, DuaRef } from "./prophet-types";

/**
 * The stories are short retellings written for Noor from what the Quran itself says (and, where marked,
 * from authentic hadith). Every Quranic passage and every du'a is shown from the Quran text source —
 * never typed or generated here. Names of nations/people are used only where the Quran gives them.
 */
export const PROPHETS: Prophet[] = [...PROPHETS_A, ...PROPHETS_B];
export const prophetById = (id: string) => PROPHETS.find((p) => p.id === id);
