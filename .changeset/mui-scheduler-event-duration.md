---
'react-mui-scheduler': minor
---

Les vues semaine et jour étirent chaque événement sur sa durée réelle : un
rendez-vous de 04:00 à 06:00 occupe quatre lignes de 30 minutes au lieu d'une.
Les événements qui se chevauchent partagent la colonne côte à côte, une fin
antérieure au début se termine le lendemain, et le glisser-déposer conserve la
durée.
