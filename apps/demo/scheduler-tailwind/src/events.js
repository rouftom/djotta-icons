/**
 * Jeu de données de la démo.
 *
 * Il couvre volontairement les cas qui cassaient la v2 : événement de plus
 * d'une heure, chevauchements transitifs, journée entière et événement qui
 * traverse minuit.
 */
export const events = [
  {
    id: 'consult-1',
    title: 'Consultation',
    start: '2026-12-15T09:00:00',
    end: '2026-12-15T10:30:00',
    groupLabel: 'Dr Murphy',
    color: '#f28f6a'
  },
  {
    id: 'visite-1',
    title: 'Visite à domicile',
    start: '2026-12-15T09:30:00',
    end: '2026-12-15T12:00:00',
    groupLabel: 'Dr Murphy',
    color: '#60a5fa'
  },
  {
    id: 'staff',
    title: 'Réunion d’équipe',
    start: '2026-12-15T10:45:00',
    end: '2026-12-15T11:15:00',
    groupLabel: 'Équipe',
    color: '#a78bfa'
  },
  {
    id: 'ferie',
    title: 'Jour férié',
    start: '2026-12-16',
    allDay: true,
    color: '#16a34a'
  },
  {
    id: 'astreinte',
    title: 'Astreinte de nuit',
    start: '2026-12-17T22:00:00',
    end: '2026-12-18T02:00:00',
    groupLabel: 'Dr Diallo',
    color: '#0ea5e9'
  },
  {
    id: 'formation',
    title: 'Formation MUI v9 → Tailwind',
    start: '2026-12-21T14:00:00',
    end: '2026-12-21T17:00:00',
    groupLabel: 'Équipe',
    color: '#f59e0b'
  },
  {
    id: 'bilan',
    title: 'Bilan trimestriel',
    start: '2026-12-28T10:00:00',
    end: '2026-12-28T11:00:00',
    groupLabel: 'Direction',
    color: '#e11d48'
  }
]
