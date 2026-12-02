import lk from "../data/lk-map.json";

/** Contour du Sri Lanka : Natural Earth 1:10m (domaine public), projeté et simplifié par scripts/lk_outline.py. */
export const LK = lk;
const [, , W, H] = lk.viewBox.split(" ").map(Number);
export const MAP_W = W;
export const MAP_H = H;

/** Même projection que le contour : équirectangulaire, corrigée à la latitude du pays. */
export const xy = (lat: number, lon: number): [number, number] => [
  (lon - lk.proj.lon0) * lk.proj.c * lk.proj.k,
  (lk.proj.lat0 - lat) * lk.proj.k,
];

/** Une courbe légère entre deux points, pour que le trajet ne soit pas une règle. */
export function arc([x1, y1]: [number, number], [x2, y2]: [number, number], bend = 0.18) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

export const CMB = { name: "Aéroport", lat: 7.18, lon: 79.884 };
