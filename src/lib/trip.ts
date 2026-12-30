import trip from "../data/trip.json";
import images from "../data/images.json";

export type Img = { src: string; page?: string; title?: string; author?: string; license?: string };
export const T = trip;
const IMAGES = images as Record<string, Img[]>;

export const IMG = (k: string): Img[] => IMAGES[k] || [];

const DAY = 864e5;
const d = (iso: string) => new Date(iso + "T12:00:00");
export const days = (a: string, b: string) => Math.round((d(b).getTime() - d(a).getTime()) / DAY);

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const dayMonth = (iso: string, short = false) => {
  const x = d(iso);
  return `${x.getDate() === 1 ? "1er" : x.getDate()} ${(short ? MOIS_COURT : MOIS)[x.getMonth()]}`;
};
/** « 1er », « 29 » */
export const dayNum = (iso: string) => dayMonth(iso, true).split(" ")[0];
/** « du 8 au 29 décembre », « du 29 décembre au 28 janvier » */
export const range = (a: string, b: string) => {
  const A = d(a), B = d(b);
  return A.getMonth() === B.getMonth()
    ? `Du ${A.getDate() === 1 ? "1er" : A.getDate()} au ${dayMonth(b)}`
    : `Du ${dayMonth(a)} au ${dayMonth(b)}`;
};
export const eur = (n: number) => n.toLocaleString("fr-FR").replace(/\s/g, " ") + " €";

/** Les vignettes Wikimedia acceptent des largeurs standard : on s'en sert pour le srcset. */
export const sized = (src: string, w: number) => src.replace(/\/\d+px-/, `/${w}px-`);
export const srcset = (src: string) =>
  /\/\d+px-/.test(src) ? [500, 960, 1280].map((w) => `${sized(src, w)} ${w}w`).join(", ") : undefined;

export const cleanTitle = (t = "") =>
  t.replace(/_/g, " ").replace(/\s*\(\d{5,}\)\s*$/, "").replace(/\b(DxO|asv\d{4}-\d{2}|img\d+|IMG[_ ]?\d+)\b/gi, "").replace(/\s{2,}/g, " ").trim();

/** Une à deux photos par lieu, en alternance, sans doublon. */
export function pick(keys: string[] = [], max = 5): Img[] {
  const lists = keys.map(IMG);
  const out: Img[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < 2 && out.length < max; round++) {
    for (const l of lists) {
      const i = l[round];
      if (i && !seen.has(i.src) && out.length < max) { seen.add(i.src); out.push(i); }
    }
  }
  return out;
}

/** Comment on passe d'un pays au suivant. */
export const HOW: Record<string, string> = {
  plane: "en avion",
  footprints: "par la frontière, en navette",
  bus: "en bus",
};

/** Pays (ou section) pas encore détaillé sur la page : affiché en grisé, « bientôt disponible ». */
const AVAILABLE = new Set<string>((trip as { available?: string[] }).available ?? []);
export const isSoon = (id: string) => !AVAILABLE.has(id);
export const SOON = "Bientôt disponible";
