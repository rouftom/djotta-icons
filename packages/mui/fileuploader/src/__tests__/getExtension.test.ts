import { describe, expect, test } from 'bun:test'

import { getExtension } from '../getExtension'

describe('getExtension', () => {
  test('extrait l’extension du nom, en minuscules', () => {
    expect(getExtension('photo.JPG')).toBe('jpg')
    expect(getExtension('contrat.pdf')).toBe('pdf')
    expect(getExtension('feuille.xlsx')).toBe('xlsx')
    expect(getExtension('archive.tar.gz')).toBe('gz')
  })

  test('accepte un chemin complet', () => {
    expect(getExtension('dossier/sous-dossier/photo.PNG')).toBe('png')
    expect(getExtension('dossier\\photo.PNG')).toBe('png')
  })

  test('renvoie une chaîne vide sans extension réelle', () => {
    expect(getExtension('.gitignore')).toBe('')
    expect(getExtension('notes.')).toBe('')
    expect(getExtension('sans-extension')).toBe('')
    expect(getExtension('')).toBe('')
    expect(getExtension()).toBe('')
  })

  test('ne dérive jamais l’extension du sous-type MIME', () => {
    // Régression de la PR rouftom/react-mui-fileuploader #35 : le code lisait
    // `file.type.split('/')[1]`, ce qui donnait `jpeg` pour `photo.jpg`.
    expect(getExtension('photo.jpg')).not.toBe('jpeg')
    expect(getExtension('photo.jpg')).toBe('jpg')
  })
})
