/**
 * Faux serveur : progression régulière, échec simulé pour les noms contenant
 * `erreur`, annulation propre via le signal.
 *
 * C'est exactement la signature d'un vrai adaptateur : `fetch` +
 * `XMLHttpRequest.upload.onprogress` (ou un SDK) renvoie le même contrat.
 */
export function fakeUpload(file, { onProgress, signal }) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('annulé'))
      return
    }

    // Un échec sur trois fichiers dont le nom contient « erreur » : la démo
    // montre le bouton « Réessayer » sans dépendre d'un vrai réseau.
    if (file.name.toLowerCase().includes('erreur')) {
      onProgress(0.4)
      setTimeout(
        () => reject(new Error('Le serveur a refusé le fichier.')),
        400
      )
      return
    }

    let progress = 0
    const timer = setInterval(() => {
      progress = Math.min(1, progress + 0.15)
      onProgress(progress)

      if (progress < 1) return

      clearInterval(timer)
      resolve({
        id: `fichier-${file.name}`,
        url: `https://exemple.test/fichiers/${encodeURIComponent(file.name)}`
      })
    }, 160)

    signal.addEventListener('abort', () => {
      clearInterval(timer)
      reject(new Error('annulé'))
    })
  })
}

/** Fichiers « déjà sur le serveur », pour montrer `defaultFiles`. */
export function preloadedFiles() {
  return [
    new File(['devis'], 'devis-2026.pdf', {
      type: 'application/pdf',
      lastModified: 1
    }),
    new File(['contrat'], 'contrat.pdf', {
      type: 'application/pdf',
      lastModified: 2
    })
  ]
}
