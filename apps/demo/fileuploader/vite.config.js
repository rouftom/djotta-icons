import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // La démo consomme la source du paquet : pas besoin de rebuild ni de
      // publication pour tester une modification de l'uploader.
      'react-mui-fileuploader': fileURLToPath(
        new URL(
          '../../../packages/mui/fileuploader/src/index.ts',
          import.meta.url
        )
      )
    },
    dedupe: [
      'react',
      'react-dom',
      '@emotion/react',
      '@emotion/styled',
      '@mui/material'
    ]
  },
  server: {
    port: 3001
  }
})
