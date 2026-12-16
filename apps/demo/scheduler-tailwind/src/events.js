/**
 * Jeu de données de la démo.
 *
 * Il couvre volontairement les cas qui cassaient la v2 : événement de plus
 * d'une heure, chevauchements transitifs, journée entière et événement qui
 * traverse minuit. Chaque tâche porte une description et des participants pour
 * alimenter le panneau de détail, le menu et les avatars empilés.
 */
const people = {
  murphy: { name: 'Shaun Murphy', color: '#f28f6a' },
  brown: { name: 'Claire Brown', color: '#60a5fa' },
  diallo: { name: 'Aïssa Diallo', color: '#a78bfa' },
  hary: { name: 'Menlendez Hary', color: '#0ea5e9' },
  mayer: { name: 'Kristina Mayer', color: '#16a34a' },
  lee: { name: 'Min-jun Lee', color: '#db2777' }
}

export const events = [
  {
    id: 'consult-1',
    title: 'Consultation',
    start: '2026-12-15T09:00:00',
    end: '2026-12-15T10:30:00',
    groupLabel: 'Dr Murphy',
    color: '#f28f6a',
    attendees: [people.murphy, people.mayer],
    meta: {
      description:
        'Suivi post-opératoire : contrôle de la cicatrice, tension et ordonnance.'
    }
  },
  {
    id: 'visite-1',
    title: 'Visite à domicile',
    start: '2026-12-15T09:30:00',
    end: '2026-12-15T12:00:00',
    groupLabel: 'Dr Murphy',
    color: '#60a5fa',
    attendees: [people.brown, people.diallo, people.lee],
    meta: {
      description:
        'Tournée de trois patients à domicile, matériel de prélèvement embarqué.'
    }
  },
  {
    id: 'staff',
    title: 'Réunion d’équipe',
    start: '2026-12-15T10:45:00',
    end: '2026-12-15T11:15:00',
    groupLabel: 'Équipe',
    color: '#a78bfa',
    attendees: [people.brown, people.diallo, people.hary, people.mayer],
    meta: { description: 'Point hebdomadaire : planning, gardes et incidents.' }
  },
  {
    id: 'ferie',
    title: 'Jour férié',
    start: '2026-12-16',
    allDay: true,
    color: '#16a34a',
    meta: { description: 'Cabinet fermé — astreinte téléphonique uniquement.' }
  },
  {
    id: 'astreinte',
    title: 'Astreinte de nuit',
    start: '2026-12-17T22:00:00',
    end: '2026-12-18T02:00:00',
    groupLabel: 'Dr Diallo',
    color: '#0ea5e9',
    attendees: [people.diallo, people.lee],
    meta: { description: 'Urgences pédiatriques, relais à 2 h par Dr Hary.' }
  },
  {
    id: 'formation',
    title: 'Formation MUI v9 → Tailwind',
    start: '2026-12-21T14:00:00',
    end: '2026-12-21T17:00:00',
    groupLabel: 'Équipe',
    color: '#f59e0b',
    attendees: [people.brown, people.hary, people.mayer],
    meta: {
      description:
        'Migration des tokens, des composants et des tests — salle 2, visio ouverte.'
    }
  },
  {
    id: 'bilan',
    title: 'Bilan trimestriel',
    start: '2026-12-28T10:00:00',
    end: '2026-12-28T11:00:00',
    groupLabel: 'Direction',
    color: '#e11d48',
    attendees: [people.murphy, people.hary],
    meta: {
      description: 'Revue des indicateurs et budget du premier trimestre.'
    }
  }
]
