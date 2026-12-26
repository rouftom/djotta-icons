import type { FileUploadClassNames } from './index.types'

/**
 * Classes stables posées sur chaque partie du composant.
 *
 * Elles servent de crochets aux feuilles de style externes et aux tests
 * d'intégration : elles ne changent pas d'une version à l'autre.
 */
export const defaultClassNames: Required<FileUploadClassNames> = {
  root: 'react-mui-fileuploader',
  header: 'react-mui-fileuploader__header',
  dropzone: 'react-mui-fileuploader__dropzone',
  placeholder: 'react-mui-fileuploader__placeholder',
  chooseButton: 'react-mui-fileuploader__choose-button',
  input: 'react-mui-fileuploader__input',
  error: 'react-mui-fileuploader__error',
  list: 'react-mui-fileuploader__list',
  item: 'react-mui-fileuploader__item',
  fileName: 'react-mui-fileuploader__file-name',
  fileSize: 'react-mui-fileuploader__file-size',
  removeButton: 'react-mui-fileuploader__remove-button',
  removeAllButton: 'react-mui-fileuploader__remove-all-button'
}

/** Joint les classes en ignorant les valeurs vides. */
export const cx = (
  ...values: Array<string | undefined | null | false>
): string => values.filter(Boolean).join(' ')

/**
 * Classes effectives : la classe stable reste posée, la surcharge de
 * l'appelant vient en plus pour pouvoir cibler un élément précis.
 */
export const mergeClassNames = (
  overrides?: FileUploadClassNames
): Required<FileUploadClassNames> => {
  const classes = { ...defaultClassNames }

  if (!overrides) return classes

  for (const key of Object.keys(classes) as Array<
    keyof typeof classes
  >) {
    const extra = overrides[key]

    if (extra) classes[key] = cx(classes[key], extra)
  }

  return classes
}
