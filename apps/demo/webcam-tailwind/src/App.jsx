import { useEffect, useState } from 'react'

import {
  createWebcamTranslator,
  describeCameraStatus,
  formatBytes,
  formatDuration,
  useWebcam,
  Webcam
} from '@rouftomb/webcam'

import { applyTheme, themes } from './theme'

const locales = [
  { value: 'fr-FR', label: 'Français (fr-FR)' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'العربية (RTL)' }
]

/** Interface maison branchée sur le hook seul, sans le composant stylé. */
function HeadlessExample({ locale, onLog }) {
  const t = createWebcamTranslator(locale)
  const {
    videoRef,
    stream,
    status,
    devices,
    start,
    stop,
    switchCamera,
    capture
  } = useWebcam()
  const [photo, setPhoto] = useState(null)

  const live = status === 'live'

  const handleCapture = async () => {
    const media = await capture({ type: 'image/jpeg' })

    if (!media) return

    onLog(`hook seul : photo ${formatBytes(media.blob.size, locale)}`)
    setPhoto(media.url)
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-base font-semibold">Hook seul, interface maison</h2>
        <p className="text-sm text-slate-600">
          <code className="text-xs">useWebcam</code> : permission, flux, bascule
          de caméra et capture — sans le composant <code>Webcam</code>. Ici la
          vidéo n’est pas mise en miroir, contrairement au preset.
        </p>
        <p className="mt-1 text-xs text-amber-700">
          Sur beaucoup de machines, une seule application peut ouvrir la caméra
          : arrête la caméra du haut avant de démarrer celle-ci.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => (live ? stop() : start())}
          disabled={status === 'requesting'}
          className="rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
        >
          {live ? t('stop') : t('start')}
        </button>

        <button
          type="button"
          onClick={handleCapture}
          disabled={!live}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
        >
          {t('capture')}
        </button>

        {devices.length > 1 ? (
          <button
            type="button"
            onClick={switchCamera}
            disabled={!live}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
          >
            {t('switchCamera')}
          </button>
        ) : null}

        <span className="text-sm text-slate-600">
          {describeCameraStatus(status, t)}
          {stream ? ` · ${devices.length} ${t('camera').toLowerCase()}` : ''}
        </span>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="aspect-video w-full max-w-md rounded bg-slate-900 object-cover"
        />
        {photo ? (
          <figure className="flex flex-col gap-1">
            <img
              src={photo}
              alt="Dernière capture du hook seul"
              className="w-40 rounded border border-slate-200 object-cover"
            />
            <figcaption className="text-xs text-slate-500">
              Dernière capture
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

export default function App() {
  const [locale, setLocale] = useState('fr-FR')
  const [theme, setTheme] = useState('blue')
  const [audio, setAudio] = useState(false)
  const [log, setLog] = useState([])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const pushLog = message =>
    setLog(current => [message, ...current].slice(0, 8))

  const describeCapture = media => {
    const size = formatBytes(media.blob.size, locale)
    const duration = media.duration
      ? ` · ${formatDuration(media.duration)}`
      : ''

    return `${media.kind === 'photo' ? 'photo' : 'vidéo'} : ${size}${duration} (${media.mimeType})`
  }

  return (
    <div
      className="min-h-screen bg-slate-100 p-4 text-slate-900"
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">
            @rouftomb/webcam
            <span className="ms-2 align-middle text-xs font-normal text-slate-500">
              démo Tailwind
            </span>
          </h1>
          <p className="text-sm text-slate-600">
            Aperçu, miroir, capture photo, enregistrement vidéo, vumètre et
            galerie. 8 langues, aucune dépendance hors React. La permission est
            demandée au clic, jamais au chargement.
          </p>
        </header>

        <div className="flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-sm">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500">Langue</span>
            <select
              value={locale}
              onChange={event => setLocale(event.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              {locales.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500">Thème</span>
            <select
              value={theme}
              onChange={event => setTheme(event.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              {Object.entries(themes).map(([value, option]) => (
                <option key={value} value={value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 pb-1 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={audio}
              onChange={event => setAudio(event.target.checked)}
            />
            micro (vumètre + son à l’enregistrement)
          </label>
        </div>

        <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <Webcam
            title="Caméra"
            locale={locale}
            audio={audio}
            onCapture={media => pushLog(describeCapture(media))}
            onGalleryChange={items =>
              pushLog(`galerie : ${items.length} média(s)`)
            }
          />
          <p className="text-xs text-slate-500">
            L’enregistrement produit du webm sur Chrome, Edge et Firefox, et du
            mp4 (H.264) sur Safari. Le téléchargement et le partage passent par
            l’API Web Share quand elle accepte les fichiers.
          </p>
        </section>

        <HeadlessExample locale={locale} onLog={pushLog} />

        <section className="rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <h2 className="mb-2 text-base font-semibold">Journal</h2>
          {log.length === 0 ? (
            <p className="text-slate-500">
              Capture une photo ou enregistre une vidéo pour voir les
              évènements.
            </p>
          ) : (
            <ul className="flex flex-col gap-1 font-mono text-xs text-slate-600">
              {log.map((entry, index) => (
                <li key={`${entry}-${index}`}>{entry}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
