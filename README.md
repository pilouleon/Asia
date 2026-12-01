# 🧭 Roadtrip Asie du Sud-Est

8 déc. 2026 → 6 juin 2027 · Sri Lanka → Thaïlande → Laos → Cambodge → Vietnam → Indonésie

🌐 **Landing page : https://pilouleon.github.io/Asia/**

## Organisation

```
carnet/                     ← vault Obsidian (à ouvrir dans Obsidian)
  Roadtrip Asie.md          ← timeline par pays
  Pays/
    01 Sri Lanka/
      Sri Lanka.md          ← timeline des villes du pays, visa, saison, budget
      01 Sigiriya.md        ← lieux à visiter, activités, infos, logement, notes
      02 Kandy.md
      …
    02 Thaïlande/ …
  Modèles/Ville.md          ← modèle pour ajouter une nouvelle ville
docs/                       ← landing page publiée sur GitHub Pages
  index.html
  assets/js/data.js         ← contenu de la page (pays, étapes, budget…)
scripts/fetch_images.py     ← récupère les photos Wikimedia → docs/assets/js/images.js
```

## Utilisation

- **Carnet** : dans Obsidian, « Open folder as vault » → choisir `carnet/`.
  Pour ajouter une ville : nouvelle note dans le dossier du pays, puis *Insérer un modèle* → `Ville`, et l'ajouter à la timeline du pays.
- **Landing page** : modifier `docs/assets/js/data.js`, puis commit + push : GitHub Pages se met à jour en 1 à 2 minutes.
- **Aperçu local** : `python3 -m http.server 4321 --directory docs` puis http://localhost:4321
