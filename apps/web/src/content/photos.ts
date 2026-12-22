/**
 * Photographs used in the occasion pages. All are from Unsplash (free to use under the Unsplash License:
 * https://unsplash.com/license) and are stored in /public/photos. Credit is shown wherever a photo appears.
 * No photograph here claims to show a particular event or night; they are atmosphere only.
 */
export type PhotoKey = "crescent" | "arches" | "windows" | "lanterns" | "quran" | "kaaba" | "beads" | "bazaar";
export interface Photo { src: string; alt: string; credit: string; page: string; position: string }

const P = (key: PhotoKey, alt: string, credit: string, id: string, position = "center"): Photo => ({ src: `/photos/${key}.jpg`, alt, credit, page: `https://unsplash.com/photos/${id}`, position });

export const PHOTOS: Record<PhotoKey, Photo> = {
  crescent: P("crescent", "A thin crescent moon in a purple twilight sky", "Daniel Carmona", "28ZpT6-gHtc", "50% 55%"),
  arches: P("arches", "A tall white arch and gold-capped columns inside a mosque", "Abrar Dhalwala", "7EJFrFpW91s", "50% 70%"),
  windows: P("windows", "Sunlight through geometric lattice windows in a prayer hall", "Hakam magdea fardana ansie", "eEMSIbyYjRk", "50% 40%"),
  lanterns: P("lanterns", "Hanging glass lanterns inside an old mosque", "Omar Abozeid", "yiTUI-1pp9c", "35% 45%"),
  quran: P("quran", "A Quran with prayer beads and a prayer mat", "GR Stocks", "HZNU2gsXlEQ", "70% 50%"),
  kaaba: P("kaaba", "The Kaaba and pilgrims at the Sacred Mosque in Makkah", "Sam Riz", "ceNCWYqL8DY", "50% 45%"),
  bazaar: P("bazaar", "A wall of glowing coloured Ramadan lanterns in a night market", "Rawan Yasser", "Y-joaXX7XCQ", "50% 35%"),
  beads: P("beads", "A Quran with wooden prayer beads", "GR Stocks", "EBwGOIpk3Zw", "50% 50%"),
};

const BY_OCCASION: Record<string, PhotoKey> = {
  "islamic-new-year": "crescent", "ashura": "windows", "mawlid": "lanterns", "rajab-begins": "crescent", "shab-e-miraj": "arches",
  "shab-e-barat": "lanterns", "ramadan-begins": "crescent", "last-ten-nights": "quran", "eid-al-fitr": "arches", "six-shawwal": "beads",
  "dhul-hijjah-ten": "kaaba", "arafah": "kaaba", "eid-al-adha": "kaaba", "tashreeq": "windows", "white-days": "crescent", "jumuah": "windows", "mon-thu-fast": "beads",
};
export const photoFor = (occasionId: string): Photo => PHOTOS[BY_OCCASION[occasionId] ?? "crescent"];
