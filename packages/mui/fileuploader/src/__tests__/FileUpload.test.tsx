import { afterEach, describe, expect, mock, test } from 'bun:test'

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material/styles'

import FileUpload from '../index'
import type {
  ContextProps,
  ExtendedFileProps,
  FileUploadProps
} from '../index.types'

afterEach(cleanup)

const theme = createTheme()

const renderUploader = (props = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <FileUpload {...props} />
    </ThemeProvider>
  )

const pdf = {
  name: 'contrat.pdf',
  size: 12_345,
  path: 'data:application/pdf;base64,AAAA',
  type: 'application/pdf',
  extension: 'pdf'
} as ExtendedFileProps

describe('FileUpload (MUI v9)', () => {
  test('affiche le titre, l’entête et le libellé du bouton par défaut', () => {
    renderUploader()

    expect(screen.getByText('React Mui file uploader')).toBeDefined()
    // L'entête est rendu deux fois : une variante desktop (h5), une mobile (h6).
    expect(
      screen.getAllByText('Drag and drop your document here')
    ).toHaveLength(2)
    expect(screen.getByText('Choose a file')).toBeDefined()
  })

  test('accepte des libellés personnalisés', () => {
    renderUploader({ title: 'Pièces jointes', buttonLabel: 'Parcourir' })

    expect(screen.getByText('Pièces jointes')).toBeDefined()
    expect(screen.getByText('Parcourir')).toBeDefined()
  })

  test('liste les fichiers initiaux et expose la suppression globale', () => {
    renderUploader({ defaultFiles: [pdf] })

    expect(screen.getByText('contrat.pdf')).toBeDefined()
    expect(screen.getByText('12.06 Kb')).toBeDefined()
    expect(screen.getByText('Remove all')).toBeDefined()
  })

  /** La zone de dépôt teintée : le `Paper` qui porte l'image d'aide. */
  const dropzone = () =>
    screen
      .getByAltText('Placeholder image')
      .closest('.MuiPaper-root') as HTMLElement

  test('ajoute le fichier déposé sur la zone de dépôt', async () => {
    const onFilesChange = mock((_files: unknown) => {})
    const { container } = renderUploader({ onFilesChange })
    const zone = dropzone()
    const file = new File(['contrat'], 'contrat.pdf', {
      type: 'application/pdf'
    })

    fireEvent.dragEnter(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })
    fireEvent.dragOver(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })

    fireEvent.drop(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })

    // `FileReader.readAsDataURL` répond dans une tâche suivante.
    await act(async () => {
      await Bun.sleep(20)
    })

    expect(screen.getByText('contrat.pdf')).toBeDefined()
    expect(onFilesChange).toHaveBeenCalled()
    expect(container.querySelector('img')).not.toBeNull()
  })

  test('ignore un glisser qui ne contient pas de fichier', async () => {
    const onError = mock((_message: string) => {})
    renderUploader({ onError })
    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files: [], types: ['text/plain'] }
      })
      await Bun.sleep(0)
    })

    expect(onError).not.toHaveBeenCalled()
    expect(screen.queryByText('Remove all')).toBeNull()
  })

  test('disableDragDrop ignore le dépôt', async () => {
    renderUploader({ disableDragDrop: true })
    const file = new File(['contrat'], 'contrat.pdf', {
      type: 'application/pdf'
    })

    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files: [file], types: ['Files'] }
      })
      await Bun.sleep(0)
    })

    expect(screen.queryByText('contrat.pdf')).toBeNull()
  })

  test('masque le placeholder quand demandé', () => {
    const { container } = renderUploader({ showPlaceholderImage: false })

    expect(container.querySelector('img')).toBeNull()
  })

  /**
   * Dépose un fichier et attend son apparition : `FileReader.readAsDataURL`
   * répond dans une tâche suivante, dont le délai varie selon la machine.
   */
  const dropFile = async (file: File) => {
    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files: [file], types: ['Files'] }
      })
    })
  }

  test('allowedExtensions compare l’extension du nom, pas le type MIME', async () => {
    // `image/jpeg` ne doit pas faire échouer une liste `['jpg']`.
    renderUploader({ allowedExtensions: ['jpg', 'xlsx'] })

    await dropFile(new File(['photo'], 'photo.jpg', { type: 'image/jpeg' }))
    expect(await screen.findByText('photo.jpg')).toBeDefined()

    await dropFile(
      new File(['tableur'], 'budget.xlsx', {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
    )
    expect(await screen.findByText('budget.xlsx')).toBeDefined()
  })

  test('refuse une extension absente de la liste et la nomme correctement', async () => {
    const onError = mock((_message: string) => {})
    renderUploader({ allowedExtensions: ['pdf'], onError })

    await dropFile(new File(['notes'], 'notes.txt', { type: 'text/plain' }))

    expect(screen.queryByText('notes.txt')).toBeNull()
    expect(onError).toHaveBeenCalledWith('Extension .txt has been excluded')
  })

  test('liste les pièces jointes en lignes par défaut', () => {
    const { container } = renderUploader({ defaultFiles: [pdf] })

    const rows = container.querySelectorAll('[data-layout="list"]')

    // Le conteneur puis la ligne de la pièce jointe.
    expect(rows).toHaveLength(2)
    expect(rows[1].textContent).toContain('contrat.pdf')
  })

  test('filesLayout=cards range les pièces jointes en cartes', () => {
    const { container } = renderUploader({
      defaultFiles: [pdf],
      filesLayout: 'cards'
    })

    const cards = container.querySelectorAll('[data-layout="cards"]')

    // Le conteneur en grille puis la carte de la pièce jointe.
    expect(cards).toHaveLength(2)
    expect(cards[1].textContent).toContain('contrat.pdf')
  })

  const annexe = {
    name: 'annexe.pdf',
    size: 2_048,
    path: 'data:application/pdf;base64,BBBB',
    type: 'application/pdf',
    extension: 'pdf'
  } as ExtendedFileProps

  const dropFiles = async (files: File[]) => {
    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files, types: ['Files'] }
      })
    })
  }

  test('maxUploadFiles ne garde que la place disponible dans une sélection', async () => {
    const onError = mock((_message: string) => {})
    renderUploader({ maxUploadFiles: 1, onError })

    // Régression de l'issue #24 : trois fichiers déposés avec un maximum de
    // un doivent en garder un seul.
    await dropFiles([
      new File(['a'], 'a.pdf', { type: 'application/pdf' }),
      new File(['b'], 'b.pdf', { type: 'application/pdf' }),
      new File(['c'], 'c.pdf', { type: 'application/pdf' })
    ])

    expect(await screen.findByText('a.pdf')).toBeDefined()
    expect(screen.queryByText('b.pdf')).toBeNull()
    expect(screen.queryByText('c.pdf')).toBeNull()
    expect(onError).toHaveBeenCalledWith(
      'You cannot attach more than 1 files'
    )
  })

  test('multiFile=false limite aussi le dépôt à un fichier', async () => {
    renderUploader({ multiFile: false })

    await dropFiles([
      new File(['a'], 'a.pdf', { type: 'application/pdf' }),
      new File(['b'], 'b.pdf', { type: 'application/pdf' })
    ])

    expect(await screen.findByText('a.pdf')).toBeDefined()
    expect(screen.queryByText('b.pdf')).toBeNull()
  })

  test('accepte yaml et un fichier sans type MIME connu', async () => {
    renderUploader({ allowedExtensions: ['json', 'yaml', 'heic'] })

    // Issue #32 : `application/x-yaml` n'est pas l'extension `yaml`.
    await dropFiles([
      new File(['config'], 'config.yaml', { type: 'application/x-yaml' })
    ])
    expect(await screen.findByText('config.yaml')).toBeDefined()

    // Issue #30 : un fichier que le navigateur ne sait pas typer n'a pas de
    // `file.type`, l'extension vient du nom.
    await dropFiles([new File(['photo'], 'IMG.HEIC', { type: '' })])
    expect(await screen.findByText('IMG.HEIC')).toBeDefined()
  })

  test('remplace les defaultFiles quand la liste change à longueur égale', async () => {
    const view = (props: Partial<FileUploadProps>) => (
      <ThemeProvider theme={theme}>
        <FileUpload {...props} />
      </ThemeProvider>
    )
    const { rerender } = render(view({ defaultFiles: [pdf] }))

    expect(await screen.findByText('contrat.pdf')).toBeDefined()

    // Issue #31 : une nouvelle liste de même longueur doit remplacer l'ancienne.
    rerender(view({ defaultFiles: [annexe] }))

    expect(await screen.findByText('annexe.pdf')).toBeDefined()
    expect(screen.queryByText('contrat.pdf')).toBeNull()
  })

  test('pose des classes stables sur chaque partie', () => {
    const { container } = renderUploader({ defaultFiles: [pdf] })

    const root = container.querySelector('.react-mui-fileuploader')

    expect(root).not.toBeNull()
    expect(root?.querySelector('.react-mui-fileuploader__header')).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__dropzone')
    ).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__choose-button')
    ).not.toBeNull()
    expect(root?.querySelector('.react-mui-fileuploader__list')).not.toBeNull()
    expect(root?.querySelector('.react-mui-fileuploader__item')).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__file-name')
    ).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__file-size')
    ).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__remove-button')
    ).not.toBeNull()
    expect(
      root?.querySelector('.react-mui-fileuploader__remove-all-button')
    ).not.toBeNull()
  })

  test('ajoute les classes demandées sans retirer les classes stables', () => {
    const { container } = renderUploader({
      defaultFiles: [pdf],
      classNames: {
        root: 'ma-carte',
        dropzone: 'ma-zone',
        item: 'ma-piece',
        fileName: 'mon-nom',
        removeButton: 'mon-bouton'
      }
    })

    const root = container.querySelector('.react-mui-fileuploader')

    expect(root?.classList.contains('ma-carte')).toBe(true)
    expect(
      root
        ?.querySelector('.react-mui-fileuploader__dropzone')
        ?.classList.contains('ma-zone')
    ).toBe(true)
    expect(
      root?.querySelector('.react-mui-fileuploader__item')?.classList.contains(
        'ma-piece'
      )
    ).toBe(true)
    expect(
      root
        ?.querySelector('.react-mui-fileuploader__file-name')
        ?.classList.contains('mon-nom')
    ).toBe(true)
    expect(
      root
        ?.querySelector('.react-mui-fileuploader__remove-button')
        ?.classList.contains('mon-bouton')
    ).toBe(true)
  })

  test('transmet className, id et sx au conteneur', () => {
    const { container } = renderUploader({
      id: 'pieces',
      className: 'ma-classe',
      sx: { maxWidth: 420 }
    })

    const root = container.querySelector<HTMLElement>('#pieces')

    expect(root).not.toBeNull()
    expect(root?.classList.contains('react-mui-fileuploader')).toBe(true)
    expect(root?.classList.contains('ma-classe')).toBe(true)
    expect(window.getComputedStyle(root as HTMLElement).maxWidth).toBe('420px')
  })

  test('conserve l’ordre des fichiers et retire selon l’index du contexte', async () => {
    let context: ContextProps | undefined
    const onFilesChange = mock((_files: ExtendedFileProps[]) => {})
    const zeta = { ...pdf, name: 'zeta.pdf' }

    renderUploader({
      defaultFiles: [zeta, annexe],
      onFilesChange,
      onContextReady: (value: ContextProps) => {
        context = value
      }
    })

    expect(await screen.findByText('zeta.pdf')).toBeDefined()

    // Issue #26 : l'ordre de `onFilesChange` est celui de la sélection, sans
    // tri alphabétique, donc les index du contexte restent valides.
    const last = onFilesChange.mock.calls.at(-1)?.[0] as ExtendedFileProps[]

    expect(last.map(file => file.name)).toEqual(['zeta.pdf', 'annexe.pdf'])

    await act(async () => {
      context?.removeFile(undefined, 0)
    })

    expect(screen.queryByText('zeta.pdf')).toBeNull()
    expect(screen.getByText('annexe.pdf')).toBeDefined()
  })
})
