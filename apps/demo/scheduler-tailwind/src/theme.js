import { createTokens, tokensToCssText } from '@rouftomb/core'

/** Thèmes proposés dans la démo : seule la couleur primaire change. */
export const themes = {
  blue: { label: 'Bleu', primary: '#2563eb', secondary: '#7c3aed' },
  violet: { label: 'Violet', primary: '#7c3aed', secondary: '#2563eb' },
  green: { label: 'Vert', primary: '#16a34a', secondary: '#0d9488' },
  rose: { label: 'Rose', primary: '#e11d48', secondary: '#9f1239' }
}

/**
 * Palette sombre : mêmes rôles que les tokens clairs, contrastes AA sur le
 * fond et les surfaces. En sombre, la primaire est éclaircie pour rester lisible
 * sur `surface`.
 */
const darkColors = {
  background: '#0b1120',
  surface: '#111827',
  surfaceMuted: '#1e293b',
  border: '#334155',
  foreground: '#f1f5f9',
  foregroundMuted: '#94a3b8',
  primaryForeground: '#ffffff',
  focus: '#60a5fa',
  success: '#4ade80',
  successMuted: '#052e16',
  warning: '#fbbf24',
  warningMuted: '#3f2d0b',
  danger: '#f87171',
  dangerMuted: '#450a0a'
}

/**
 * Jetons complets du thème courant.
 *
 * La démo les confie à `<ThemeProvider global>` : les libs Tailwind ne lisent
 * que les variables `--rt-*`, un seul provider suffit donc à uniformiser
 * scheduler, uploader et webcam.
 */
export function createThemeTokens(name = 'blue', mode = 'light') {
  const theme = themes[name] ?? themes.blue

  return createTokens({
    color: {
      primary: theme.primary,
      secondary: theme.secondary,
      ...(mode === 'dark' ? darkColors : {})
    }
  })
}

/**
 * Pose les tokens avant le premier rendu (évite un flash de couleurs).
 * `ThemeProvider` reprend ensuite la main à chaque changement de thème.
 */
export function applyTheme(name = 'blue', mode = 'light') {
  const css = tokensToCssText(createThemeTokens(name, mode))

  let style = document.getElementById('rt-tokens')

  if (!style) {
    style = document.createElement('style')
    style.id = 'rt-tokens'
    document.head.append(style)
  }

  style.textContent = css
  document.documentElement.style.colorScheme = mode
  document.documentElement.dataset.mode = mode
}
