# react-mui-webcam

Composant webcam React basé sur MUI — **paquet en cours de création**.

## État

Ce paquet n'était pas encore implémenté : le dépôt d'origine ne contenait qu'un
`package.json` vide (jamais publié sur npm, aucun dépôt GitHub). Le code réel de
la démo vivait dans l'app CRA `react-material-libs-app`
(`src/ui/webcam/Media.jsx`, `SelfieDialog.jsx`, `Wrapper.js`) ; il est conservé
ici dans `reference/` comme spécification fonctionnelle de départ.

## Cible (voir `PLAN.md` à la racine)

- `useWebcam` : énumération des devices, bascule avant/arrière, contraintes
  résolution/fps, états permission/erreur, cleanup strict au démontage.
- `<Webcam />` : miroir, overlays, `aspect-ratio` configurable.
- `<CameraCapture />` : dialogue de capture photo → `Blob` (canvas `toBlob`).
- Enregistrement `MediaRecorder` (webm, mp4 si supporté), timer, taille.
- Galerie de snapshots, téléchargement / `navigator.share`.
- Mocks `navigator.mediaDevices` pour les tests, matrice Safari/iOS documentée.

Le paquet sera publié en `0.1.0` à l'issue de la Phase 3/4, après réécriture en
TypeScript et migration MUI v5 → v7.
