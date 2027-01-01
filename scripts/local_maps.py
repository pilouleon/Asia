"""Génère src/data/maps/local.json : les cartes zoomées autour de chaque logement.

Source : OpenStreetMap (ODbL), fichiers JSON exportés d'Overpass avec `out geom`.
Usage : python3 scripts/local_maps.py dossier/ (pip install shapely)
Le dossier contient coast*.json (littoral), road*.json (grandes routes), lake*.json (lacs).
"""
import glob
import json
import math
import sys
from pathlib import Path

from shapely import unary_union
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, polygonize

W = 600  # largeur de chaque carte en unités SVG
# base -> (sud, ouest, nord, est)
BOXES = {
    "khao-sok": (8.80, 98.42, 9.12, 98.92),
    "lanta": (7.17, 98.86, 7.74, 99.44),
    "ao-nang": (7.66, 98.52, 8.36, 99.32),
    "chiang-mai": (18.38, 98.40, 19.50, 99.44),
    "chiang-rai": (19.66, 99.44, 20.42, 100.50),
}


def ways(pattern, folder):
    for f in sorted(glob.glob(f"{folder}/{pattern}")):
        for e in json.load(open(f, encoding="utf-8"))["elements"]:
            if "geometry" in e:
                yield e["id"], [(p["lon"], p["lat"]) for p in e["geometry"]]
            for m in e.get("members", []):
                if "geometry" in m and m.get("role") == "outer":
                    yield m["ref"], [(p["lon"], p["lat"]) for p in m["geometry"]]


def main(folder):
    coast = list({i: g for i, g in ways("coast*.json", folder)}.values())
    roads = [LineString(g) for g in {i: g for i, g in ways("road*.json", folder)}.values() if len(g) > 1]
    lake = unary_union(list(polygonize(linemerge([LineString(g) for g in {i: g for i, g in ways("lake*.json", folder)}.values()]))))
    out = {"source": "© contributeurs OpenStreetMap (ODbL)"}
    for name, (s, w, n, e) in BOXES.items():
        c = math.cos(math.radians((s + n) / 2))
        k = W / ((e - w) * c)
        h = (n - s) * k
        b = box(w, s, e, n)
        px = lambda x, y: ((x - w) * c * k, (n - y) * k)  # noqa: E731

        def path(geom, close, eps, least=0):
            parts = []
            for g in getattr(geom, "geoms", [geom]):
                if g.is_empty:
                    continue
                for r in ([g.exterior, *g.interiors] if close else [g]):
                    pts = [px(*p[:2]) for p in r.coords]
                    if close and abs(Polygon(pts).area) < least:
                        continue
                    pts = list(LineString(pts).simplify(eps).coords)
                    if len(pts) > (3 if close else 1):
                        parts.append("M" + "L".join(f"{x:.0f},{y:.0f}" if not close else f"{x:.1f},{y:.1f}" for x, y in pts) + ("Z" if close else ""))
            return "".join(parts)

        lines = [x for x in (LineString(g).intersection(b) for g in coast) if not x.is_empty]
        if lines:
            # la terre est à gauche du littoral : on teste un point juste à gauche de chaque segment
            faces = list(polygonize(unary_union([*lines, b.boundary])))
            votes = [0] * len(faces)
            for g in coast:
                for (x1, y1), (x2, y2) in zip(g, g[1:]):
                    L = math.hypot(x2 - x1, y2 - y1)
                    if not L:
                        continue
                    for side, v in ((1, 1), (-1, -1)):
                        q = Point((x1 + x2) / 2 - side * (y2 - y1) / L * 2e-5, (y1 + y2) / 2 + side * (x2 - x1) / L * 2e-5)
                        if not b.contains(q):
                            continue
                        for i, f in enumerate(faces):
                            if f.bounds[0] <= q.x <= f.bounds[2] and f.bounds[1] <= q.y <= f.bounds[3] and f.contains(q):
                                votes[i] += v * L
                                break
            land = unary_union([f for f, v in zip(faces, votes) if v > 0])
        else:
            land = b
        net = linemerge([x for x in (r.intersection(b) for r in roads) if x.geom_type == "LineString" and not x.is_empty])
        wet = lake.intersection(b)
        out[name] = {
            "w": W, "h": round(h), "land": path(land, True, 0.5, 2),
            "water": "" if wet.is_empty else path(wet, True, 0.8, 6), "roads": path(net.simplify(0.0005), False, 1.2),
            "proj": {"lon0": w, "lat0": n, "c": round(c, 6), "k": round(k, 3)},
        }
        print(name, W, round(h), {x: len(out[name][x]) for x in ("land", "water", "roads")})
    dest = Path(__file__).resolve().parent.parent / "src" / "data" / "maps" / "local.json"
    dest.write_text(json.dumps(out, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1])
