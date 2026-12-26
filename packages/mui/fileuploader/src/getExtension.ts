/**
 * Extension d'un nom de fichier, en minuscules et sans point.
 *
 * Le sous-type MIME n'est pas une extension : `image/jpeg` donne `jpeg` alors
 * qu'un fichier `photo.jpg` doit répondre `jpg`, une archive bureautique expose
 * un sous-type interminable et un fichier sans type renvoie `undefined`. Le nom
 * du fichier est la seule source fiable, avec le repli MIME pour les fichiers
 * qui n'ont pas d'extension.
 *
 * `archive.tar.gz` renvoie `gz`, `.gitignore` et `notes.` renvoient `''` ; un
 * chemin complet (`dossier/photo.PNG`, `dossier\photo.PNG`) est accepté.
 *
 * @param {string} [name] nom ou chemin du fichier
 * @returns {string} l'extension en minuscules, ou une chaîne vide
 */
export function getExtension(name?: string): string {
  const base = String(name ?? '')
    .split(/[\\/]/)
    .pop()

  if (!base) return ''

  const dot = base.lastIndexOf('.')

  if (dot <= 0 || dot === base.length - 1) return ''

  return base.slice(dot + 1).toLowerCase()
}
