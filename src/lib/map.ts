import lk from "../data/maps/lk.json";
import th from "../data/maps/th.json";

/**
 * Contours des pays détaillés ville par ville : Natural Earth 1:10m (domaine public),
 * projetés et simplifiés par scripts/outline.py.
 */
export type Outline = typeof lk;
export const OUTLINES: Record<string, Outline> = { LK: lk, TH: th };

export const size = (o: Outline) => {
  const [, , w, h] = o.viewBox.split(" ").map(Number);
  return { w, h };
};

/** Même projection que le contour : équirectangulaire, corrigée à la latitude du pays. */
export const xy = (o: Outline, lat: number, lon: number): [number, number] => [
  (lon - o.proj.lon0) * o.proj.c * o.proj.k,
  (o.proj.lat0 - lat) * o.proj.k,
];

/** Une courbe légère entre deux points, pour que le trajet ne soit pas une règle. */
export function arc([x1, y1]: [number, number], [x2, y2]: [number, number], bend = 0.18) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/** Cadrages régionaux : le trajet entre deux îles se voit mal à l'échelle du pays. */
export const VIEWS = {
  sud: { north: 9.15, south: 6.95, west: 98.25, east: 99.8 },
  nord: { north: 20.6, south: 18.5, west: 98.35, east: 100.85 },
};
