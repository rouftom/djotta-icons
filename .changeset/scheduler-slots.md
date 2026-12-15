---
'@rouftomb/scheduler': minor
---

Points d'extension sans réimplémenter les interactions : `renderEvent(event, view)`
remplace le contenu du bouton d'événement dans les quatre vues (clic,
double-clic, glisser et titre accessible conservés), `toolbarExtra` ajoute du
contenu à la fin de la toolbar et `onEventDelete` remonte `Suppr`/`Retour
arrière` (sans modificateur) sur un événement focalisé. Type `RenderEvent`
exporté.
