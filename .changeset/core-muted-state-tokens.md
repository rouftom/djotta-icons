---
'@rouftomb/core': patch
---

Ajoute `successMuted`, `warningMuted` et `dangerMuted` aux tokens de couleur :
les composants Tailwind utilisaient déjà `--rt-color-danger-muted` en secours,
la variable n'existait pas et un thème sombre héritait d'un fond rose clair.
Chaque état a maintenant son fond teinté par défaut, surchargeable comme les
autres.
