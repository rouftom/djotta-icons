# Demo - react-mui-scheduler

Playground for the Material UI scheduler (MUI v9 + React 19) under Vite.

```bash
bun install        # from the monorepo root
bun run dev        # http://localhost:3000
bun run build      # production build into dist/
```

The demo imports `react-mui-scheduler` through a Vite alias pointing at
`packages/mui/scheduler/src`: library changes are visible without a rebuild.

The page lets you change the locale (`ar`, `de`, `en`, `es`, `fr`, `ja`, `ko`,
`zh`), the mode (day / week / month / timeline), the first day of the week,
`legacyStyle` and the toolbar options. The demo events are defined in
`src/App.jsx`.
