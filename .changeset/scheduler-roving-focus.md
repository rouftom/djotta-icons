---
'@rouftomb/scheduler': patch
---

Corrige le focus au clavier des grilles mois et semaine : quand la case cible
est déjà la case active (focus posé ailleurs, bord de grille), l'état ne
changeait pas, l'effet de focus ne tournait pas et le focus restait sur la case
précédente. Le test correspondant échouait le 16 décembre, la case active
initiale étant « aujourd'hui ».
