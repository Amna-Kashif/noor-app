import type { EN } from "./dictionaries";

type Flat<N> = { [K in keyof N & string]: `${K}.${keyof N[K] & string}` }[keyof N & string];
/** Every translation key that exists in the English dictionaries, e.g. "nav.home". */
export type TKey = Flat<typeof EN>;
/** A partial dictionary for namespace N in another language. */
export type Dict<N extends keyof typeof EN> = Partial<Record<keyof (typeof EN)[N] & string, string>>;
