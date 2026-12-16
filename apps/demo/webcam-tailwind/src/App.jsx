import { useMemo, useState } from 'react'

import { ThemeProvider } from '@rouftomb/core'
import {
  createWebcamTranslator,
  describeCameraStatus,
  formatBytes,
  formatDuration,
  useWebcam,
  Webcam
} from '@rouftomb/webcam'

import Select from './components/Select'
import Switch from './components/Switch'
import { createThemeTokens, themes } from './theme'

const locales = [
  { value: 'fr-FR', label: 'Français (fr-FR)' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'العربية (RTL)' }
]

const themeOptions = Object.entries(themes).map(([value, theme]) => ({
  value,
  label: theme.label
}))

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

  const secondary =
    'rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2 py-1 text-xs font-medium disabled:opacity-40'

  return (
    <section className="flex flex-col gap-2 text-xs">
      <div>
        <h2 className="text-sm font-semibold">Hook seul</h2>
        <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
          <code>useWebcam</code> sans le composant <code>Webcam</code> : la
          vidéo n’est pas mise en miroir ici.
        </p>
      </div>

      <p className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-warning,#b45309)] bg-[var(--rt-color-warning-muted,#fffbeb)] px-2 py-1 text-[var(--rt-color-warning,#b45309)]">
        Une seule application peut ouvrir la caméra à la fois : arrête la caméra
        du haut avant de démarrer celle-ci.
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => (live ? stop() : start())}
          disabled={status === 'requesting'}
          className="rounded-[var(--rt-radius-sm,0.25rem)] bg-[var(--rt-color-foreground,#0f172a)] px-2 py-1 font-medium text-[var(--rt-color-background,#ffffff)] disabled:opacity-40"
        >
          {live ? t('stop') : t('start')}
        </button>

        <button
          type="button"
          onClick={handleCapture}
          disabled={!live}
          className={secondary}
        >
          {t('capture')}
        </button>

        {devices.length > 1 ? (
          <button
            type="button"
            onClick={switchCamera}
            disabled={!live}
            className={secondary}
          >
            {t('switchCamera')}
          </button>
        ) : null}
      </div>

      <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
        {describeCameraStatus(status, t)}
        {stream ? ` · ${devices.length} ${t('camera').toLowerCase()}` : ''}
      </p>

      <div className="flex items-start gap-2">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="aspect-video w-full rounded-[var(--rt-radius-sm,0.25rem)] bg-[#0f172a] object-cover"
        />
        {photo ? (
          <figure className="flex w-20 shrink-0 flex-col gap-1">
            <img
              src={photo}
              alt="Dernière capture du hook seul"
              className="w-full rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] object-cover"
            />
            <figcaption className="text-[10px] text-[var(--rt-color-foreground-muted,#64748b)]">
              Capture
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

function IconButton({ label, active, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-[var(--rt-radius-sm,0.25rem)] border transition-colors hover:bg-[var(--rt-color-surface-muted,#f8fafc)] ${
        active
          ? 'border-[var(--rt-color-primary,#2563eb)] text-[var(--rt-color-primary,#2563eb)]'
          : 'border-[var(--rt-color-border,#e2e8f0)]'
      }`}
    >
      {children}
    </button>
  )
}

const PanelIcon = ({ side = 'start' }) => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
  >
    <rect x="2.5" y="3.5" width="15" height="13" rx="2" />
    <path d="M7.5 3.5v13" />
    {side === 'end' ? <path d="M12.5 3.5v13" /> : null}
  </svg>
)

const SunIcon = () => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <circle cx="10" cy="10" r="3.2" />
    <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" />
  </svg>
)

const MoonIcon = () => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path d="M16 12.4A6.6 6.6 0 017.6 4a6.6 6.6 0 108.4 8.4z" />
  </svg>
)

export default function App() {
  const [locale, setLocale] = useState('fr-FR')
  const [theme, setTheme] = useState('blue')
  const [mode, setMode] = useState('light')
  const [audio, setAudio] = useState(false)
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [log, setLog] = useState([])

  const tokens = useMemo(() => createThemeTokens(theme, mode), [theme, mode])

  const pushLog = message =>
    setLog(current => [message, ...current].slice(0, 12))

  const describeCapture = media => {
    const size = formatBytes(media.blob.size, locale)
    const duration = media.duration
      ? ` · ${formatDuration(media.duration)}`
      : ''

    return `${media.kind === 'photo' ? 'photo' : 'vidéo'} : ${size}${duration} (${media.mimeType})`
  }

  return (
    <ThemeProvider theme={tokens} global colorScheme={mode}>
      <div
        className="flex h-dvh w-screen flex-col overflow-hidden bg-[var(--rt-color-background,#ffffff)] text-[var(--rt-color-foreground,#0f172a)]"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] px-3 py-2">
          <IconButton
            label={leftOpen ? 'Masquer les réglages' : 'Afficher les réglages'}
            active={leftOpen}
            onClick={() => setLeftOpen(open => !open)}
          >
            <PanelIcon />
          </IconButton>

          <div className="flex min-w-0 items-baseline gap-2">
            <h1 className="truncate text-sm font-semibold">@rouftomb/webcam</h1>
            <span className="hidden text-[11px] text-[var(--rt-color-foreground-muted,#64748b)] sm:inline">
              démo Tailwind · 8 langues · aucune dépendance hors React
            </span>
          </div>

          <div className="ms-auto flex items-center gap-2">
            <div className="hidden w-36 md:block">
              <Select
                label="Langue"
                value={locale}
                options={locales}
                onChange={setLocale}
              />
            </div>
            <div className="hidden w-28 lg:block">
              <Select
                label="Couleur"
                value={theme}
                options={themeOptions}
                onChange={setTheme}
              />
            </div>
            <IconButton
              label={mode === 'dark' ? 'Passer en clair' : 'Passer en sombre'}
              active={mode === 'dark'}
              onClick={() =>
                setMode(current => (current === 'dark' ? 'light' : 'dark'))
              }
            >
              {mode === 'dark' ? <MoonIcon /> : <SunIcon />}
            </IconButton>
            <IconButton
              label={rightOpen ? 'Masquer le panneau' : 'Afficher le panneau'}
              active={rightOpen}
              onClick={() => setRightOpen(open => !open)}
            >
              <PanelIcon side="end" />
            </IconButton>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {leftOpen ? (
            <aside className="w-64 shrink-0 overflow-y-auto border-e border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)]">
              <div className="flex flex-col gap-4 p-3">
                <section className="flex flex-col gap-2">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                    Affichage
                  </h2>
                  <Select
                    label="Langue"
                    value={locale}
                    options={locales}
                    onChange={setLocale}
                  />
                  <Select
                    label="Couleur"
                    value={theme}
                    options={themeOptions}
                    onChange={setTheme}
                  />
                </section>

                <section className="flex flex-col gap-2">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                    Confort
                  </h2>
                  <Switch
                    label="Thème sombre"
                    checked={mode === 'dark'}
                    onChange={checked => setMode(checked ? 'dark' : 'light')}
                  />
                  <Switch
                    label="Micro (vumètre + son)"
                    checked={audio}
                    onChange={setAudio}
                  />
                </section>

                <section className="flex flex-col gap-1 text-xs text-[var(--rt-color-foreground-muted,#64748b)]">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide">
                    À savoir
                  </h2>
                  <p>
                    La permission est demandée au clic, jamais au chargement. Le
                    miroir est actif par défaut sur la caméra frontale.
                  </p>
                  <p>
                    L’enregistrement produit du webm sur Chrome, Edge et
                    Firefox, et du mp4 (H.264) sur Safari.
                  </p>
                  <p>
                    Le téléchargement et le partage passent par l’API Web Share
                    quand elle accepte les fichiers.
                  </p>
                </section>
              </div>
            </aside>
          ) : null}

          <main className="min-w-0 flex-1 overflow-y-auto p-3">
            <div className="mx-auto flex max-w-3xl flex-col gap-3">
              <Webcam
                title="Caméra"
                locale={locale}
                audio={audio}
                aspectRatio="16 / 9"
                className="rounded-[var(--rt-radius-md,0.5rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] p-3"
                onCapture={media => pushLog(describeCapture(media))}
                onGalleryChange={items =>
                  pushLog(`galerie : ${items.length} média(s)`)
                }
              />
            </div>
          </main>

          {rightOpen ? (
            <aside className="w-80 shrink-0 overflow-y-auto border-s border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)]">
              <div className="flex flex-col gap-4 p-3">
                <HeadlessExample locale={locale} onLog={pushLog} />

                <section className="flex flex-col gap-1 text-xs">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                    Journal
                  </h2>
                  {log.length === 0 ? (
                    <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
                      Capture une photo ou enregistre une vidéo pour voir les
                      évènements.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {log.map((entry, index) => (
                        <li
                          key={`${entry}-${index}`}
                          className="rounded-[var(--rt-radius-sm,0.25rem)] bg-[var(--rt-color-surface-muted,#f8fafc)] px-2 py-1 font-mono text-[11px]"
                        >
                          {entry}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </ThemeProvider>
  )
}
