---
'@rouftomb/scheduler': minor
---

Remplace les boutons de vue de la toolbar par `ViewSelect`, une listbox ARIA
icône + texte (flèches, `Home`/`End`, `Entrée`, `Échap`).

Réécrit `EventEditorDialog` : date et heure séparées par borne (plus de
`datetime-local` côte à côte), validation du titre, de la date réelle et de la
fin postérieure au début, parsing local sans débordement (`parseDateTimeInput`)
et slots `header` / `fields` / `footer` pour remplacer une partie du dialogue.
