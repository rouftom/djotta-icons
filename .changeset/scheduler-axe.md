---
'@rouftomb/scheduler': patch
---

Audit `axe-core` automatisé (`src/__tests__/a11y.test.tsx`) : quatre vues, état
vide, « +n », sélecteur de date ouvert et vue arabe. `color-contrast` est
désactivé sous happy-dom (aucune mise en page) ; les contrastes restent tenus par
les tokens. Aucune violation sur l'état actuel.
