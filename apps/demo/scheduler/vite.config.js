import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // La démo consomme la source du paquet : pas besoin de rebuild pour voir
      // une modification du scheduler ni de publier pour tester.
      'react-mui-scheduler': fileURLToPath(
        new URL('../../../packages/mui/scheduler/src/index.js', import.meta.url)
      )
    },
    dedupe: [
      'react',
      'react-dom',
      '@emotion/react',
      '@emotion/styled',
      '@mui/material',
      '@mui/x-date-pickers'
    ]
  },
  server: {
    port: 3000
  }
})
