---
'@rouftomb/scheduler': patch
---

Navigation clavier de la grille mois : *roving tabindex* (une seule case dans
l'ordre de tabulation), flèches d'un jour / d'une semaine, `Home`/`End` aux
bords de la semaine, `PageUp`/`PageDown` pour changer de mois via la nouvelle
prop `onMonthChange` (câblée par `Scheduler`), `Entrée`/`Espace` pour activer le
jour. Les lignes de la grille sont désormais de vraies `row` et aujourd'hui est
marqué `aria-current="date"` au lieu d'un `aria-selected` trompeur.
