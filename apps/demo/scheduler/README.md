# Démo — react-mui-scheduler

Playground du scheduler Material UI (MUI v9 + React 19), migré de Create React
App vers Vite.

```bash
bun install        # depuis la racine du monorepo
bun run dev        # http://localhost:3000
bun run build      # build de production dans dist/
```

La démo importe `react-mui-scheduler` via un alias Vite pointant sur
`packages/mui/scheduler/src` : les modifications de la lib sont visibles sans
rebuild.

La page permet de changer la locale (`ar`, `de`, `en`, `es`, `fr`, `ja`, `ko`,
`zh`), le mode (jour / semaine / mois / timeline), le premier jour de semaine,
le `legacyStyle` et les options de la toolbar. Les événements de démonstration
sont définis dans `src/App.jsx`.
