---
'@rouftomb/scheduler': patch
'@rouftomb/core': patch
---

Recherche dans la toolbar : prop `searchable` (champ contrôlé, filtre appliqué
après `searchDebounceMs`, 200 ms par défaut) et `filterEvents(events, query)`
exporté — titre, `groupLabel` et `user`, accents et casse ignorés, requête vide
renvoyant le même tableau pour ne pas recalculer les layouts. Nouveau hook
`useDebouncedValue` dans `@rouftomb/core`.
