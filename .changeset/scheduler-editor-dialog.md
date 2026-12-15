---
'@rouftomb/scheduler': patch
'@rouftomb/core': patch
---

`EventEditorDialog` : création et édition d'un événement dans un `<dialog>`
natif (`showModal()`, piège de focus et `Échap` fournis par le navigateur, repli
sur l'attribut `open` sans `showModal`). Champs titre, début, fin, journée
entière ; validation (titre requis, fin ≥ début) avec messages traduits en
`role="alert"` ; `onSubmit` reçoit `{ title, start, end, allDay }` et ne ferme
pas le dialogue. `toDateTimeInputValue` est exporté. Nouvelles clés i18n pour le
dialogue dans les huit langues, plus un test `axe` du dialogue ouvert.
