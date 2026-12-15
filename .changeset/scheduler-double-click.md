---
'@rouftomb/scheduler': patch
---

`onEventDoubleClick` sur les quatre vues et sur `Scheduler` : le double-clic
remonte l'événement pour ouvrir un éditeur. Le clic simple reste émis
immédiatement (pas de temporisation), à l'appelant de distinguer les deux.
