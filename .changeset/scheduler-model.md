---
'@rouftomb/scheduler': patch
---

Première couche de données du scheduler Tailwind : modèle `EventInput`
(`start`/`end` réels, `allDay`, `color`, `groupLabel`, `user`, `meta`),
`normalizeEvents` (validation, tri, `issues` remontées), `fromLegacyEvent` pour
la migration depuis la v2 MUI, `layoutOverlaps` (grappes de chevauchements par
colonnes) et `groupEventsByDay` (découpage par jour).
