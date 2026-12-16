# Demo - react-mui-fileuploader

Playground for the Material UI file uploader (MUI v9 + React 19) under Vite.

```bash
bun install        # from the monorepo root
bun run dev        # http://localhost:3001
bun run build      # production build into dist/
```

The demo imports `react-mui-fileuploader` through a Vite alias pointing at
`packages/mui/fileuploader/src`: library changes are visible without a rebuild.

The options (multiple files, base64, maximum size, `acceptedType`) can be driven
from the page; the files received by `onFilesChange` are listed below.
