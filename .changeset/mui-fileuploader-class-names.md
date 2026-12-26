---
'react-mui-fileuploader': minor
---

Chaque partie du composant porte une classe stable
(`react-mui-fileuploader__dropzone`, `__item`, `__remove-button`, etc.) et la
prop `classNames` ajoute une classe par partie. `className`, `id` et `sx` sont
désormais transmis au conteneur au lieu d'être ignorés.
