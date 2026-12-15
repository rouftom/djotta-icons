import { blue, orange } from '@mui/material/colors'

export const schedulerTheme = {
  palette: {
    mode: 'light',
    divider: 'rgba(0, 0, 0, 0.12)',
    primary: {
      light: blue[400],
      main: blue[500],
      dark: blue[700],
      contrastText: '#fff'
    },
    secondary: {
      light: orange[400],
      main: orange[500],
      dark: orange[700],
      contrastText: '#fff'
    },
    contrastThreshold: 3
  }
}
