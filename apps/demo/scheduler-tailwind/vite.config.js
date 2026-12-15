import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Pas d'alias vers la source : la démo consomme le paquet **construit**
// (`dist/`), exactement comme un utilisateur qui l'installe. C'est ce qui
// valide au passage le contrat de styling (`@source` sur `dist` dans
// `src/index.css`). Lancer `bun run build` à la racine avant `bun run dev`.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  server: {
    port: 3002
  }
})
