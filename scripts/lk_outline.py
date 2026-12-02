"""Génère src/data/lk-map.json : le contour du Sri Lanka pour les cartes d'étapes.

Source : Natural Earth 1:10m Admin 0 Countries (domaine public).
Usage : python3 scripts/lk_outline.py chemin/vers/ne_10m_admin_0_countries.geojson
(télécharger le fichier sur github.com/nvkelso/natural-earth-vector, dossier geojson)
"""
import json
import math
import sys
from pathlib import Path

C = math.cos(math.radians(7.8))  # latitude moyenne du pays
K = 100  # unités SVG par degré
EPS = 0.35  # tolérance de simplification, en unités SVG


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1e-9
    i, m = 0, 0
    for j in range(1, len(pts) - 1):
        d = abs(dy * pts[j][0] - dx * pts[j][1] + b[0] * a[1] - b[1] * a[0]) / L
        if d > m:
            i, m = j, d
    if m > eps:
        return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [a, b]


def main(src):
    d = json.load(open(src, encoding="utf-8"))
    f = next(x for x in d["features"] if x["properties"].get("ADM0_A3") == "LKA")
    polys = f["geometry"]["coordinates"]
    lons = [p[0] for poly in polys for p in poly[0]]
    lats = [p[1] for poly in polys for p in poly[0]]
    lon0, lat0 = min(lons) - 0.08, max(lats) + 0.08
    W = (max(lons) + 0.08 - lon0) * C * K
    H = (lat0 - (min(lats) - 0.08)) * K
    pr = lambda p: ((p[0] - lon0) * C * K, (lat0 - p[1]) * K)  # noqa: E731
    parts = []
    for poly in polys:
        pts = [pr(p) for p in poly[0]]
        h = len(pts) // 2  # anneau fermé : on simplifie les deux moitiés
        s = rdp(pts[: h + 1], EPS)[:-1] + rdp(pts[h:], EPS)
        if len(s) >= 5:
            parts.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in s) + "Z")
    out = {
        "source": "Natural Earth 1:10m Admin 0 (domaine public)",
        "viewBox": f"0 0 {W:.0f} {H:.0f}",
        "d": "".join(parts),
        "proj": {"lon0": round(lon0, 4), "lat0": round(lat0, 4), "c": round(C, 6), "k": K},
    }
    dest = Path(__file__).resolve().parent.parent / "src" / "data" / "lk-map.json"
    dest.write_text(json.dumps(out) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1])
