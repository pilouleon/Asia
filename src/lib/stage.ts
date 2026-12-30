/** Types des étapes « avec options » : horaires, sacs, logements, choix. Utilisés par la Thaïlande. */
export type Act = { title: string; text: string; img: string; safari?: boolean; optional?: boolean; kind?: "Incontournable" | "Authentique" | "Fun" };

/** Une autre façon de faire le même trajet. */
export type Way = { how: string; time?: string; price?: string; text?: string; link?: string };

/** Un trajet entre deux logements : heure de départ, heure d'arrivée, et où sont les sacs. */
export type Leg = {
  date: string; from: string; to: string; how: string;
  leave: string; arrive: string; nextDay?: boolean;
  length: string; price: string; link?: string;
  bags: { state: string; text: string };
  day?: { at: string; text: string }[];
  others?: Way[]; othersOpen?: boolean;
};

export type Stay = { name: string; price: string; note?: string; url: string };

/** Plusieurs façons de vivre un même moment ; la première est celle qu'on conseille. */
export type Option = {
  label: string; why: string; name?: string; lat?: number; lon?: number;
  facts?: string[]; leg?: Leg; out?: Leg; stays?: Stay[]; acts?: Act[];
};
export type Choice = { title: string; text: string; view?: View; options: Option[] };

export type View = "sud" | "nord";
