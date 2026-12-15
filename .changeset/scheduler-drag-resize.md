---
'@rouftomb/scheduler': minor
---

Déplacement et redimensionnement des événements horaires dans les vues
semaine/jour : `onEventMove(event, { start, end })` en glissant le corps,
`onEventResize(event, { start, end })` en glissant la poignée basse. Pas de
l'heure de la grille, durée et minutes conservées (`moveEventRange`), fin calée
sur la borne de la case survolée (`resizeEventRange`), tous deux exportés. Un clic sans déplacement reste un clic, le clic qui suit un glisser
est neutralisé, un événement à cheval sur minuit n'est pas manipulable et le
clavier passe par l'éditeur. La case visée est teintée pendant le glisser.
