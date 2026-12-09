# Roadtrip Asie du Sud-Est

8 déc. 2026 – 6 juin 2027 : Sri Lanka, Thaïlande, Laos, Cambodge, Vietnam, Indonésie.

**Landing page : https://pilouleon.github.io/Asia/**

## Organisation

```
src/data/trip.json      contenu de la page : pays, étapes, budget, visas, saisons
src/data/images.json    photos Wikimedia Commons (générées par scripts/fetch_images.py)
src/pages/index.astro   la page
src/components/         Country (un pays), Photos (bandeau qui glisse),
                        Bases + StepMap (Sri Lanka et Thaïlande ville par ville, avec la carte de chaque trajet)
src/data/maps/          contours du Sri Lanka et de la Thaïlande (Natural Earth, domaine public),
                        générés par scripts/outline.py
src/styles/global.css   thème daisyUI « carnet » + styles du tracé, du billet, des bandeaux
carnet/                 vault Obsidian (dans le repo, pas sur la landing page)
```

Stack : [Astro](https://astro.build), [Tailwind CSS v4](https://tailwindcss.com) et [daisyUI 5](https://daisyui.com) (dock, collapse, tabs).
Polices : Newsreader et Archivo (Google Fonts).

## Modifier la page

1. Éditer `src/data/trip.json`.
2. `npm run build` (recompile la page dans `docs/`).
3. `git commit` puis `git push` : GitHub Pages publie `docs/` en 1 à 2 minutes.

## En local

```bash
npm install
npm run dev     # http://localhost:4321/Asia
```
