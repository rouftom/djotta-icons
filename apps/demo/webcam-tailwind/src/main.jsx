import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { applyTheme } from './theme'
import './index.css'

// Les tokens sont posés avant le premier rendu pour éviter un flash de couleurs
// par défaut (App les réapplique quand le thème change).
applyTheme('blue')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
