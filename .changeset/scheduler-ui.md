---
'@rouftomb/scheduler': patch
---

Composants de rendu du scheduler Tailwind : `MonthView` (grille 6 × 7,
événements par jour avec découpage des nuits, journée entière sans heure,
« +n » au-delà de `maxEventsPerDay`), `SchedulerToolbar` (navigation
précédent/aujourd'hui/suivant, titre dépendant de la vue, sélecteur limité aux
vues implémentées) et `Scheduler` contrôlable (`date`/`view` + callbacks,
`locale`, `messages`, RTL pour `ar`, normalisation systématique des
événements). Le rendu s'appuie sur les classes Tailwind et les tokens `--rt-*`
de `@rouftomb/core`, avec repli en dur.
