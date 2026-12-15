import { useEffect, useState } from 'react'

import { EventEditorDialog, Scheduler } from '@rouftomb/scheduler'

import { events } from './events'
import { applyTheme, themes } from './theme'

const locales = [
  { value: 'fr-FR', label: 'Français (fr-FR)' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'العربية (RTL)' }
]

export default function App() {
  const [locale, setLocale] = useState('fr-FR')
  const [weekStartsOn, setWeekStartsOn] = useState(1)
  const [theme, setTheme] = useState('blue')
  const [log, setLog] = useState('Clique sur un événement ou un jour.')
  // `null` = dialogue fermé ; `{ event }` = édition ; `{ range }` = création.
  const [editor, setEditor] = useState(null)
  const [items, setItems] = useState(events)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-900">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold">
            @rouftomb/scheduler
            <span className="ml-2 align-middle text-xs font-normal text-slate-500">
              démo Tailwind
            </span>
          </h1>
          <p className="text-sm text-slate-600">
            Cinq vues (mois, semaine, jour, timeline, agenda), sélecteur de date,
            tokens <code className="text-xs">--rt-*</code>, 8 langues, RTL.
            Chevauchements, journée entière et événement de nuit sont dans le
            jeu de données.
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
            <span className="text-xs font-medium text-slate-500">
              Début de semaine
            </span>
            <select
              value={weekStartsOn}
              onChange={event => setWeekStartsOn(Number(event.target.value))}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              <option value={1}>Lundi</option>
              <option value={0}>Dimanche</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500">Thème</span>
            <select
              value={theme}
              onChange={event => setTheme(event.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              {Object.entries(themes).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </label>

          <p className="ml-auto text-xs text-slate-500">
            5 vues · glisser, déplacer, redimensionner, Suppr · recherche · 8 langues · RTL
          </p>
        </div>

        <Scheduler
          events={items}
          defaultDate="2026-12-15"
          locale={locale}
          weekStartsOn={weekStartsOn}
          maxEventsPerDay={3}
          searchable
          className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
          onEventClick={event =>
            setLog(
              `Événement « ${event.title} » (${event.start.toLocaleString(locale)})`
            )
          }
          onDayClick={date =>
            setLog(`Jour cliqué : ${date.toLocaleDateString(locale)}`)
          }
          onEventDoubleClick={event => setEditor({ event })}
          onEventMove={(event, range) => {
            setItems(current =>
              current.map(item =>
                item.id === event.id ? { ...item, ...range } : item
              )
            )
            setLog(`« ${event.title} » déplacé`)
          }}
          onEventDelete={event => {
            setItems(current => current.filter(item => item.id !== event.id))
            setLog(`« ${event.title} » supprimé`)
          }}
          onEventResize={(event, range) => {
            setItems(current =>
              current.map(item =>
                item.id === event.id ? { ...item, ...range } : item
              )
            )
            setLog(`« ${event.title} » redimensionné`)
          }}
          onSlotClick={(start, end) => setEditor({ range: { start, end } })}
          onRangeSelect={(start, end) => setEditor({ range: { start, end } })}
          onShowMore={(date, dayEvents) =>
            setLog(
              `${dayEvents.length} événements le ${date.toLocaleDateString(locale)}`
            )
          }
        />

        <EventEditorDialog
          open={editor !== null}
          event={editor?.event ?? null}
          defaultRange={editor?.range ?? null}
          locale={locale}
          onCancel={() => setEditor(null)}
          onSubmit={draft => {
            if (editor?.event) {
              setItems(current =>
                current.map(item =>
                  item.id === editor.event.id ? { ...item, ...draft } : item
                )
              )
              setLog(`« ${draft.title} » modifié`)
            } else {
              setItems(current => [
                ...current,
                {
                  ...draft,
                  id: crypto.randomUUID?.() ?? `event-${Date.now()}`
                }
              ])
              setLog(`« ${draft.title} » créé`)
            }

            setEditor(null)
          }}
        />

        <aside
          aria-live="polite"
          className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-sm"
        >
          <span className="text-xs font-medium text-slate-500">Journal </span>
          {log}
        </aside>
      </div>
    </div>
  )
}
