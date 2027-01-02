"""Génère src/data/maps/iles.json : le littoral andaman, de Phang Nga à Koh Lipe.

Source : OpenStreetMap (ODbL), fichiers JSON exportés d'Overpass avec `out geom`.
Usage : python3 scripts/south_map.py dossier/ (pip install shapely)
Le dossier contient les morceaux de littoral (*.json).
"""
import glob
import json
import math
import sys
from pathlib import Path

from shapely import STRtree, unary_union
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize

W = 600
S, O, N, E = 6.38, 98.24, 8.50, 99.95


def main(folder):
    coast = {}
    for f in sorted(glob.glob(f"{folder}/*.json")):
        try:
            d = json.load(open(f, encoding="utf-8"))
        except ValueError:
            continue
        for e in d["elements"]:
            if len(e.get("geometry", [])) > 1:
                coast[e["id"]] = [(p["lon"], p["lat"]) for p in e["geometry"]]
    b = box(O, S, E, N)
    c = math.cos(math.radians((S + N) / 2))
    k = W / ((E - O) * c)
    lines = [x for x in (LineString(g).intersection(b) for g in coast.values()) if not x.is_empty]
    faces = list(polygonize(unary_union([*lines, b.boundary])))
    tree = STRtree(faces)
    votes = [0.0] * len(faces)
    # la terre est à gauche du littoral : on teste un point de chaque côté
    for g in coast.values():
        step = max(1, len(g) // 40)
        for (x1, y1), (x2, y2) in list(zip(g, g[1:]))[::step]:
            d = math.hypot(x2 - x1, y2 - y1)
            if not d:
                continue
            for v in (1, -1):
                q = Point((x1 + x2) / 2 - v * (y2 - y1) / d * 2e-5, (y1 + y2) / 2 + v * (x2 - x1) / d * 2e-5)
                for i in tree.query(q, predicate="intersects"):
                    votes[i] += v * d
    land = unary_union([f for f, v in zip(faces, votes) if v > 0])
    parts = []
    for p in getattr(land, "geoms", [land]):
        for r in [p.exterior, *p.interiors]:
            pts = [((x - O) * c * k, (N - y) * k) for x, y in r.coords]
            if abs(Polygon(pts).area) < 1.2:
                continue
            pts = list(LineString(pts).simplify(0.45).coords)
            if len(pts) > 3:
                parts.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z")
    out = {"source": "© contributeurs OpenStreetMap (ODbL)", "w": W, "h": round((N - S) * k), "land": "".join(parts),
           "proj": {"lon0": O, "lat0": N, "c": round(c, 6), "k": round(k, 3)}}
    dest = Path(__file__).resolve().parent.parent / "src" / "data" / "maps" / "iles.json"
    dest.write_text(json.dumps(out, ensure_ascii=False) + "\n", encoding="utf-8")
    print(len(faces), out["h"], len(out["land"]))


if __name__ == "__main__":
    main(sys.argv[1])
