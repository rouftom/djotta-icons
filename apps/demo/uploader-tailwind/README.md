# Démo `@rouftomb/uploader` (Tailwind)

Playground Vite 8 + Tailwind v4 de la gamme Tailwind.

```bash
bun run build                                      # depuis la racine : construit core et uploader
cd apps/demo/uploader-tailwind && bun run dev      # http://localhost:3003
```

Comme les autres démos Tailwind, **aucun alias** vers la source : la démo
importe le paquet construit (`dist/index.js`), donc elle valide ce que verra un
utilisateur :

- résolution `exports` (`import` → ESM, `require` → CJS) ;
- contrat de styling `@source '../../../../packages/tailwind/uploader/dist'`
  dans `src/index.css` — sans lui, aucune classe Tailwind des composants n'est
  générée ;
- injection des tokens `--rt-*` par `tokensToCssText()` (`src/theme.js`).

Conséquence : après une modification de `packages/tailwind/**`, relancer
`bun run build` avant de recharger la page.

## Ce que montre la démo

- glisser-déposer, collage (`Ctrl+V`) et sélecteur de fichiers ;
- validation : `accept`, extensions, taille maximale (message formaté en `ko`
  lisibles), plafond de fichiers, doublons, dimensions d'image ;
- progression par fichier, annulation et reprise (un nom contenant « erreur »
  échoue volontairement) ;
- `defaultFiles` resynchronisé quand la case « précharger » change ;
- langue (`fr-FR`, `en`, `de`, `es`, `ja`, `ar` — RTL) et thème à chaud ;
- second exemple branché sur `useFileUpload` seul, avec une interface maison :
  c'est l'API headless, sans le composant stylé.
