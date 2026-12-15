---
'@rouftomb/scheduler': patch
---

Vue timeline : `TimelineView` (frise horizontale sur la semaine, une ligne par
`groupLabel`/`user`, « non assigné » en dernier, couloirs pour les
recouvrements) et `buildTimelineLayout` exporté — barre continue pour les
événements de nuit, jours complets pour la journée entière, ratios 0 → 1 sur la
période. `Scheduler` accepte `view="timeline"` et `laneHeight`, et n'affiche
plus aucune vue vide dans son sélecteur.
