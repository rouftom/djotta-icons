import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Comme les autres démos Tailwind, aucun alias vers la source : la démo
// consomme `dist/` et valide donc le contrat de styling (`@source` sur `dist`
// dans `src/index.css`) et la résolution des `exports`.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  server: {
    port: 3004
  }
})
