# Démo — react-mui-fileuploader

Playground de l'uploader de fichiers Material UI (MUI v9 + React 19) sous Vite.

```bash
bun install        # depuis la racine du monorepo
bun run dev        # http://localhost:3001
bun run build      # build de production dans dist/
```

La démo importe `react-mui-fileuploader` via un alias Vite pointant sur
`packages/mui/fileuploader/src` : les modifications de la lib sont visibles sans
rebuild.

Les options (multi-fichiers, base64, taille max, `acceptedType`) sont pilotables
depuis la page ; les fichiers reçus par `onFilesChange` sont listés en dessous.
