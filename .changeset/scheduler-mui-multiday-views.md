---
'react-mui-scheduler': minor
---

Découpe les tâches multi-jours dans les vues semaine et jour : chaque jour
couvert reçoit son segment, à l'heure de départ le premier jour et à minuit les
suivants, marqués d'une flèche `↳` et non déplaçables. La grille horaire couvre
désormais 24 h en libellés 12 h (`01:00 PM`) au lieu de s'arrêter à midi, et le
glisser-déposer conserve la durée d'origine — y compris pour une tâche de nuit
(`22:00` → `02:00`) — et décale la date de fin des mêmes jours que le début
quand la tâche est multi-jours.
