import React from 'react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, ThemeProvider } from '@mui/material/styles'

import App from './App'
import { schedulerTheme } from './theme'
import './index.css'

const rootElement = document.getElementById('root')

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider theme={createTheme(schedulerTheme)}>
      <App />
    </ThemeProvider>
  </StrictMode>
)
