import { createTokens, tokensToCssText } from '@rouftomb/core'

/** Thèmes proposés dans la démo : seule la couleur primaire change. */
export const themes = {
  blue: { label: 'Bleu', primary: '#2563eb', secondary: '#7c3aed' },
  violet: { label: 'Violet', primary: '#7c3aed', secondary: '#2563eb' },
  green: { label: 'Vert', primary: '#16a34a', secondary: '#0d9488' },
  rose: { label: 'Rose', primary: '#e11d48', secondary: '#9f1239' }
}

/** Jetons complets du thème courant, posés par `<ThemeProvider global>`. */
export function createThemeTokens(name = 'blue') {
  const theme = themes[name] ?? themes.blue

  return createTokens({
    color: { primary: theme.primary, secondary: theme.secondary }
  })
}

/** Pose les tokens avant le premier rendu (évite un flash de couleurs). */
export function applyTheme(name = 'blue') {
  const css = tokensToCssText(createThemeTokens(name))

  let style = document.getElementById('rt-tokens')

  if (!style) {
    style = document.createElement('style')
    style.id = 'rt-tokens'
    document.head.append(style)
  }

  style.textContent = css
}
