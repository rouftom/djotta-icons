---
'@rouftomb/scheduler': minor
'@rouftomb/core': patch
---

Ajoute les participants aux événements (`EventAttendee`, champ `attendees`) et
les affiche en pile d'initiales via `AvatarStack` dans les vues semaine, mois,
agenda et timeline ; `data-event="<id>"` est posé sur chaque bouton
d'événement pour brancher un menu contextuel externe.

Corrige aussi la timeline : une barre qui commence ou finit hors de la période
a désormais un angle droit (`continuesBefore` / `continuesAfter`) et une
largeur minimale, au lieu de disparaître sous le pixel sur une échelle
hebdomadaire. Les ombres par défaut sont retirées (timeline, cartes, sélecteur
de date) et le glisser affiche un aperçu flottant qui suit le pointeur.

Côté `@rouftomb/core`, le vocabulaire commun gagne les clés d'un menu de tâche
(`actions`, `details`, `none`, `moreActions`, `edit`, `duplicate`, `delete`,
`close`, `attendees`, `description`, `group`, `assignee`, `color`, `date`) dans
les 8 locales.
