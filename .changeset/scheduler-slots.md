---
'@rouftomb/scheduler': patch
---

Créneaux cliquables dans les vues semaine et jour : chaque heure est un bouton
transparent sous les événements qui remonte `onSlotClick(start, end)` (nouvelle
prop de `WeekView` et de `Scheduler`). Une seule case est tabulable, les flèches
parcourent la grille (`↓`/`↑` d'une heure, `←`/`→` d'un jour, `Home`/`End` aux
bornes, `Entrée`/`Espace` pour sélectionner) sans sortir de la période affichée.
