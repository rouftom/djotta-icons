---
'react-mui-fileuploader': minor
---

Rend tous les textes remplaçables et passe les libellés par défaut en anglais.
La nouvelle prop `messages` fusionne des surcharges partielles avec
`defaultMessages` (`{count}`, `{max}`, `{name}`, `{extension}` interpolés) ;
`defaultMessages`, `formatMessage` et le type `FileUploadMessages` sont exportés.
Les props historiques (`title`, `header`, `buttonLabel`, `buttonRemoveLabel`,
`imageSrcAlt`, `errorSizeMessage`) gardent la priorité. Le bouton de retrait
d'une pièce jointe reçoit un nom accessible (`Remove {name}`), ce qui supprime
les libellés fixes.
