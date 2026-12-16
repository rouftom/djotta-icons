import { createTheme } from '@mui/material/styles'

/**
 * Thème de la démo : les deux modes partagent la même forme pour que seul le
 * contraste change. `dense` est activé globalement (densité « compacte »).
 */
export function buildTheme(mode) {
  return createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#60a5fa' : '#1976d2' },
      secondary: { main: mode === 'dark' ? '#c4b5fd' : '#7c3aed' },
      background:
        mode === 'dark'
          ? { default: '#0b1120', paper: '#111827' }
          : { default: '#f1f5f9', paper: '#ffffff' }
    },
    shape: { borderRadius: 8 },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiPaper: { defaultProps: { elevation: 0 } },
      MuiToolbar: { defaultProps: { variant: 'dense' } },
      MuiList: { defaultProps: { dense: true } },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiFormControl: { defaultProps: { size: 'small', margin: 'dense' } },
      MuiMenuItem: { defaultProps: { dense: true } }
    }
  })
}
