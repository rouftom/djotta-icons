---
'@rouftomb/scheduler': minor
'@rouftomb/core': patch
---

Nouvelle vue **agenda** : liste chronologique groupée par jour, sans grille
horizontale (`AgendaView`, `buildAgenda(events, date, options)` exporté).
`agendaDays` règle le nombre de jours listés (7 par défaut), `includeEmptyDays`
garde les journées vides, un événement multi-jours n'apparaît que sur son jour de
début et la journée entière passe avant les événements horaires. La toolbar
couvre la période (`15 – 21 déc. 2026`) et la navigation avance de la fenêtre.
`view`/`defaultView` acceptent `agenda` ; la vue rejoint les vues par défaut.
Nouvelle clé i18n `viewSwitcher` dans les huit langues (nom accessible du groupe
de boutons de vue).
