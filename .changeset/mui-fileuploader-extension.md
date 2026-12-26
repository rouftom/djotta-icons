---
'react-mui-fileuploader': patch
---

`allowedExtensions` lit désormais l'extension dans le nom du fichier : un
`photo.jpg` (`image/jpeg`) passe une liste `['jpg']` et un `budget.xlsx` passe
`['xlsx']`. Le sous-type MIME ne sert plus que de repli pour les fichiers sans
extension, au lieu de produire des valeurs comme `jpeg` ou un type bureautique
complet. Le calcul est exposé par le nouvel utilitaire `getExtension`.
