import { createTokens, tokensToCssText } from '@rouftomb/core'

/** Thèmes proposés dans la démo : seule la couleur primaire change. */
export const themes = {
  blue: { label: 'Bleu', primary: '#2563eb', secondary: '#7c3aed' },
  violet: { label: 'Violet', primary: '#7c3aed', secondary: '#2563eb' },
  green: { label: 'Vert', primary: '#16a34a', secondary: '#0d9488' },
  rose: { label: 'Rose', primary: '#e11d48', secondary: '#9f1239' }
}

/**
 * Injecte la règle `:root { --rt-* }` dans le document.
 *
 * C'est l'API publique de thème du socle : aucun CSS à builder, la même
 * fonction marche en SSR (`<style>` rendu côté serveur) et côté client.
 */
export function applyTheme(name = 'blue') {
  const theme = themes[name] ?? themes.blue
  const css = tokensToCssText(
    createTokens({
      color: { primary: theme.primary, secondary: theme.secondary }
    })
  )

  let style = document.getElementById('rt-tokens')

  if (!style) {
    style = document.createElement('style')
    style.id = 'rt-tokens'
    document.head.append(style)
  }

  style.textContent = css
}
