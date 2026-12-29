# Portfolio de Yaniss Augot

- `npm install` puis `npm run dev` : lancer le site en local.
- `npm run build` : construire le site dans `dist/`.

## Modifier le site

- **Textes, dates, liens, cours** : `src/content.ts`. Remplacer `TODO` par l'adresse d'un site le rend cliquable.
- **CV** : déposer `cv-yaniss-augot.pdf` dans `public/`. Le bouton apparaît tout seul.
- **Captures des projets** : déposer `youstats.png`, `spotistats.png`, `timelinewrapped.png` et `energy.png` dans `src/assets/captures/`.
- **Version courte** : l'adresse suivie de `?essentiel` l'ouvre directement. Ses projets se choisissent dans `ESSENTIAL` (`src/content.ts`), ses étapes dans `build` (`src/layout.ts`).
