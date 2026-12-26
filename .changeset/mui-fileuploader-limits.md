---
'react-mui-fileuploader': patch
---

`maxUploadFiles` compte maintenant la place restante : trois fichiers déposés
d'un coup avec un maximum de un n'en garde qu'un et signale `tooManyFiles`.
`multiFile={false}` plafonne aussi le dépôt à un fichier.

`defaultFiles` remplace la liste interne dès que son contenu change, même à
longueur égale, tandis qu'une suppression faite par l'utilisateur n'est plus
annulée au rendu suivant.
