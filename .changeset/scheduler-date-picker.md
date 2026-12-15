---
'@rouftomb/scheduler': patch
'@rouftomb/core': patch
---

Sélecteur de date dans la toolbar : `DatePickerPopover` (bouton calendrier +
panneau mois), monté par `SchedulerToolbar` dès que `onDateChange` est fourni et
câblé par `Scheduler` sur sa date courante. La grille réutilise `getMonthMatrix`
de `@rouftomb/core` — pas de `react-day-picker` ni de feuille de style externe.
Panneau non modal : `Échap` et clic extérieur le referment avec retour du focus,
*roving tabindex*, flèches (inversées en RTL), `Home`/`End`,
`PageUp`/`PageDown`, `Entrée`/`Espace`. Nouvelle clé i18n `selectDate` dans les
huit langues.
