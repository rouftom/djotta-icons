import { useMemo, useState } from 'react'

import { ThemeProvider } from '@rouftomb/core'
import {
  createUploaderTranslator,
  formatBytes,
  Uploader,
  useFileUpload
} from '@rouftomb/uploader'

import { fakeUpload, preloadedFiles } from './mockUpload'
import { createThemeTokens, themes } from './theme'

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
  const t = createUploaderTranslator(locale)
  const upload = useFileUpload({
    accept: 'image/*',
    maxFiles: 3,
    maxFileSize: 5 * 1024 * 1024,
    autoUpload: false,
    uploadFile: fakeUpload,
    onUploadComplete: file => onLog(`headless : ${file.name} téléversé`)
  })

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-base font-semibold">Hook seul, interface maison</h2>
        <p className="text-sm text-slate-600">
          <code className="text-xs">useFileUpload</code> : validation, aperçus,
          progression, reprise — sans le composant <code>Uploader</code>. Les
          fichiers restent en attente jusqu’au bouton « Téléverser ».
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm hover:bg-slate-100">
          <span>{t('upload')}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="text-xs"
            onChange={event => {
              upload.addFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </label>

        <span className="text-sm tabular-nums text-slate-600">
          {upload.files.length} / 3 · {Math.round(upload.progress * 100)} %
        </span>

        <button
          type="button"
          onClick={upload.uploadAll}
          disabled={!upload.hasPending}
          className="rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
        >
          Téléverser
        </button>

        <button
          type="button"
          onClick={upload.clear}
          disabled={upload.files.length === 0}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
        >
          {t('clear')}
        </button>
      </div>

      {upload.files.length === 0 ? (
        <p className="text-xs text-slate-500">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {upload.files.map(file => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded border border-slate-200 px-2 py-1 text-sm"
            >
              <span className="truncate">
                {file.name}{' '}
                <span className="text-xs text-slate-500">
                  {formatBytes(file.size, locale)} · {file.status} ·{' '}
                  {Math.round(file.progress * 100)} %
                </span>
              </span>
              <span className="flex gap-1">
                {file.status === 'error' || file.status === 'canceled' ? (
                  <button
                    type="button"
                    onClick={() => upload.retry(file.id)}
                    className="text-xs underline"
                  >
                    {t('retry')}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => upload.removeFile(file.id)}
                  className="text-xs underline"
                >
                  {t('remove')}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function App() {
  const [locale, setLocale] = useState('fr-FR')
  const [theme, setTheme] = useState('blue')
  const [withDefaults, setWithDefaults] = useState(false)
  const [layout, setLayout] = useState('list')
  const [log, setLog] = useState([])

  const tokens = useMemo(() => createThemeTokens(theme), [theme])

  const pushLog = message =>
    setLog(current => [message, ...current].slice(0, 6))

  return (
    <ThemeProvider theme={tokens} global>
      <div
        className="min-h-screen bg-[var(--rt-color-background,#ffffff)] p-4 text-[var(--rt-color-foreground,#0f172a)]"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <header className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold">
              @rouftomb/uploader
              <span className="ms-2 align-middle text-xs font-normal text-slate-500">
                démo Tailwind
              </span>
            </h1>
            <p className="text-sm text-slate-600">
              Glisser-déposer, coller (Ctrl+V), validation centralisée,
              progression par fichier, reprise et messages en 8 langues. Aucune
              dépendance hors React.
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

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">
                Disposition
              </span>
              <select
                value={layout}
                onChange={event => setLayout(event.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1"
              >
                <option value="list">Liste</option>
                <option value="cards">Cartes</option>
              </select>
            </label>

            <label className="flex items-center gap-2 pb-1 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={withDefaults}
                onChange={event => setWithDefaults(event.target.checked)}
              />
              précharger deux fichiers (<code>defaultFiles</code>)
            </label>
          </div>

          <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <Uploader
              title="Pièces jointes"
              description="Images et PDF, 5 MB maximum, 5 fichiers. Un fichier dont le nom contient « erreur » échoue, pour voir « Réessayer »."
              accept="image/*,.pdf"
              maxFileSize={5 * 1024 * 1024}
              maxFiles={5}
              locale={locale}
              layout={layout}
              uploadFile={fakeUpload}
              defaultFiles={withDefaults ? preloadedFiles() : undefined}
              onReject={rejections => {
                for (const { file, issues } of rejections) {
                  pushLog(
                    `refusé : ${file.name} (${issues.map(issue => issue.code).join(', ')})`
                  )
                }
              }}
              onUploadComplete={file => pushLog(`téléversé : ${file.name}`)}
              onUploadError={file =>
                pushLog(`échec : ${file.name} — ${file.error ?? 'inconnu'}`)
              }
            />
          </section>

          <HeadlessExample locale={locale} onLog={pushLog} />

          <section className="rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
            <h2 className="mb-2 text-base font-semibold">Journal</h2>
            {log.length === 0 ? (
              <p className="text-slate-500">
                Ajoute un fichier pour voir les évènements.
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
    </ThemeProvider>
  )
}
