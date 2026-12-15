# Démo `@rouftomb/scheduler` (Tailwind)

Playground Vite 8 + Tailwind v4 de la gamme Tailwind.

```bash
bun run build            # depuis la racine : construit @rouftomb/core et @rouftomb/scheduler
cd apps/demo/scheduler-tailwind && bun run dev   # http://localhost:3002
```

Contrairement aux démos MUI, **aucun alias** vers la source : la démo importe le
paquet construit (`dist/index.js`), donc elle valide ce que verra un utilisateur :

- résolution `exports` (`import` → ESM, `require` → CJS) ;
- contrat de styling `@source '../../../../packages/tailwind/scheduler/dist'`
  dans `src/index.css` — sans lui, aucune classe Tailwind des composants n'est
  générée ;
- injection des tokens `--rt-*` par `tokensToCssText()` (`src/theme.js`).

Conséquence : après une modification de `packages/tailwind/**`, relancer
`bun run build` avant de recharger la page.

## Ce que montre la démo

- changement de langue (`fr-FR`, `en`, `de`, `es`, `ja`, `ar` — RTL) ;
- début de semaine lundi / dimanche ;
- thème à chaud (bleu, violet, vert, rose) sans rebuild ;
- jeu de données couvrant chevauchements transitifs, journée entière et
  événement de nuit ;
- journal des interactions (`onEventClick`, `onDayClick`, `onShowMore`).
