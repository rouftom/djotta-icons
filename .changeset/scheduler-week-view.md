---
'@rouftomb/scheduler': patch
---

Vues semaine et jour : `WeekView` (grille horaire, 7 colonnes ou 1 seule,
`startHour`/`endHour`/`hourHeight`, bande « journée entière », en-têtes de jours
cliquables) et `buildWeekLayout` exporté — les événements sont rognés sur le
jour affiché et sur la plage horaire visible avant le calcul des chevauchements,
puis positionnés en minutes depuis le haut de la grille. `Scheduler` accepte
désormais `view="week"` et `view="day"`.
