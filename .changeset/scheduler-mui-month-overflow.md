---
'react-mui-scheduler': patch
---

Corrige le débordement horizontal de la vue mois après le repli d'un panneau :
la largeur d'un événement étiré sur plusieurs colonnes est exprimée en
pourcentage de la cellule (bornée à sept colonnes) et recalculée quand la
cellule change de taille, au lieu de rester un `width` en pixels calculé pour
la largeur précédente.
