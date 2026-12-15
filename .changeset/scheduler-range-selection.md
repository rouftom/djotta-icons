---
'@rouftomb/scheduler': patch
---

Sélection de plage dans les vues semaine/jour : `onRangeSelect(start, end)` sur
`WeekView` et `Scheduler`. Glisser entre deux cases (relâchement hors grille
compris) ou `Maj` + flèches puis `Entrée` ; `Échap` annule. La plage est
ordonnée, peut traverser minuit, et un clic simple vaut une plage d'une heure
quand la sélection est active — le clic qui suit un glisser n'émet pas
`onSlotClick`.
