---
'react-mui-scheduler': minor
---

Ajoute `EventEditorDialog` : formulaire contrôlé avec validation (titre, date
réelle, fin postérieure au début), date et heure séparées par borne, parsing des
heures `09:00` / `9:00 pm` / `09:00 AM`, `Date` acceptée en entrée et slots
`header` / `fields` / `footer`. Les helpers `toDateInput`, `parseHourInput`,
`formatHourInput` et `parseDateTimeInput` sont exportés.

Remplace le `ToggleButtonGroup` Mois/Semaine/Jour/Chronologie par un `Select`
non natif avec icône et texte, et ajoute les libellés du dialogue aux 8 locales.
