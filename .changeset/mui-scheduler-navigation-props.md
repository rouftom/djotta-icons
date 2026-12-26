---
'react-mui-scheduler': minor
---

Nouveaux props de navigation : `defaultDate` choisit la date affichée au
premier rendu, `onModeChange(mode, previousMode)` et
`onDateChange(date, previousDate)` préviennent l'appelant quand l'utilisateur
change de vue ou de date, et `options.modes` restreint le sélecteur aux vues
demandées (`defaultMode` exclu retombe sur la première autorisée).

Le clic sur une cellule du mois déclenche maintenant `onCellClick` même quand
la cellule contient des événements, le clic sur l'événement restant réservé à
`onTaskClick`. Les libellés japonais, allemands et arabes sont corrigés : les
jours de la semaine ne sont plus des traductions automatiques (`3月`, `Diens`,
`تزوج`). Les libellés de navigation `previous` et `next` sont ajoutés aux neuf
dictionnaires et les flèches de la toolbar deviennent accessibles.
