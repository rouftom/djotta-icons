import React, { useMemo, useRef, useState } from 'react'
import { addDays, format, getMonth, getYear, parse } from 'date-fns'
import {
  AppBar,
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Chip,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography
} from '@mui/material'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep'
import EditIcon from '@mui/icons-material/Edit'
import EventNoteIcon from '@mui/icons-material/EventNote'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import Scheduler from 'react-mui-scheduler'

import { buildTheme } from './theme'

/* Libellés des sélecteurs : la valeur transmise à la lib reste inchangée. */
const viewOptions = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'timeline', label: 'Chronologie' }
]

const weekStartOptions = [
  { value: 'mon', label: 'Lundi' },
  { value: 'sun', label: 'Dimanche' }
]

const transitionOptions = [
  { value: 'zoom', label: 'Zoom' },
  { value: 'fade', label: 'Fondu' },
  { value: 'slide', label: 'Glissement' }
]

const localeOptions = [
  { value: 'ar', label: 'العربية' },
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'zh', label: '中文' }
]

/* Exemples calés sur le mois courant : ils restent visibles quelle que soit
   la date d'ouverture de la démo. */
const today = new Date()
const exampleDate = (offsetDays = 0) =>
  format(
    addDays(new Date(getYear(today), getMonth(today), 1), offsetDays),
    'yyyy-MM-dd'
  )

const palette = [
  '#f28f6a',
  '#099ce5',
  '#263686',
  '#16a34a',
  '#a78bfa',
  '#e11d48'
]

const people = {
  murphy: { name: 'Shaun Murphy', color: '#f28f6a' },
  brown: { name: 'Claire Brown', color: '#60a5fa' },
  diallo: { name: 'Aïssa Diallo', color: '#a78bfa' },
  hary: { name: 'Menlendez Hary', color: '#0ea5e9' },
  mayer: { name: 'Kristina Mayer', color: '#16a34a' },
  lee: { name: 'Min-jun Lee', color: '#db2777' }
}

const defaultEvents = [
  {
    id: 'event-1',
    label: 'Consultation',
    groupLabel: 'Dr Shaun Murphy',
    user: 'Dr Shaun Murphy',
    color: '#f28f6a',
    startHour: '04:00 AM',
    endHour: '05:00 AM',
    date: exampleDate(),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer',
    description: 'Suivi post-opératoire et renouvellement d’ordonnance.',
    attendees: [people.murphy, people.mayer]
  },
  {
    id: 'event-2',
    label: 'Visite à domicile',
    groupLabel: 'Dr Claire Brown',
    user: 'Dr Claire Brown',
    color: '#099ce5',
    startHour: '09:00 AM',
    endHour: '10:30 AM',
    date: exampleDate(1),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer',
    description: 'Tournée de trois patients, matériel de prélèvement.',
    attendees: [people.brown, people.diallo, people.lee]
  },
  {
    id: 'event-3',
    label: 'Réunion d’équipe',
    groupLabel: 'Dr Menlendez Hary',
    user: 'Dr Menlendez Hary',
    color: '#263686',
    startHour: '01:00 PM',
    endHour: '02:00 PM',
    date: exampleDate(3),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer',
    description: 'Planning, gardes et incidents de la semaine.',
    attendees: [people.hary, people.mayer, people.brown, people.diallo]
  },
  {
    id: 'event-4',
    label: 'Consultation prénatale',
    groupLabel: 'Dr Shaun Murphy',
    user: 'Dr Shaun Murphy',
    color: '#f28f6a',
    startHour: '08:00 AM',
    endHour: '09:00 AM',
    date: exampleDate(13),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer',
    description: 'Troisième trimestre : monitorage et échographie.',
    attendees: [people.murphy, people.lee]
  }
]

const initials = name =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => Array.from(word)[0])
    .join('')
    .toUpperCase()

const formatTaskDate = (value, locale) => {
  const parsed = value ? parse(value, 'yyyy-MM-dd', new Date()) : new Date()

  return Number.isNaN(parsed.getTime())
    ? '—'
    : parsed.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      })
}

const emptyDraft = date => ({
  label: '',
  date: date || format(new Date(), 'yyyy-MM-dd'),
  startHour: '09:00 AM',
  endHour: '10:00 AM',
  groupLabel: '',
  description: ''
})

export default function App() {
  const [mode, setMode] = useState('light')
  const [locale, setLocale] = useState('fr')
  const [legacyStyle, setLegacyStyle] = useState(false)
  const [viewMode, setViewMode] = useState('month')
  const [weekStart, setWeekStart] = useState('mon')
  const [transition, setTransition] = useState('zoom')
  const [options, setOptions] = useState({
    transitionMode: 'zoom',
    startWeekOn: 'mon',
    defaultMode: 'month'
  })
  const [events, setEvents] = useState(defaultEvents)
  const [selectedId, setSelectedId] = useState(null)
  const [dialogId, setDialogId] = useState(null)
  const [editor, setEditor] = useState(null)
  const [menu, setMenu] = useState(null)
  const [log, setLog] = useState(['Clique une tâche pour ouvrir son menu.'])
  const pointer = useRef({ x: 0, y: 0 })

  const theme = useMemo(() => buildTheme(mode), [mode])
  const selected = events.find(event => event.id === selectedId) ?? null
  const dialogTask = events.find(event => event.id === dialogId) ?? null

  const pushLog = message =>
    setLog(current => [message, ...current].slice(0, 8))

  const updateOptions = patch => {
    setOptions(current => ({ ...current, ...patch }))
  }

  const handleEventsChange = item => {
    setEvents(current =>
      current.map(event => (event.id === item?.id ? item : event))
    )
    pushLog(`« ${item?.label} » mis à jour`)
  }

  const openMenu = (task, event) => {
    setSelectedId(task?.id ?? null)
    setMenu({
      task,
      x: event?.clientX ?? pointer.current.x,
      y: event?.clientY ?? pointer.current.y
    })
  }

  const deleteTask = task => {
    if (!task) return

    setEvents(current => current.filter(event => event.id !== task.id))
    setSelectedId(null)
    setMenu(null)
    setDialogId(null)
    pushLog(`« ${task.label} » supprimé`)
  }

  const duplicateTask = task => {
    if (!task) return

    const copy = {
      ...task,
      id: `task-${Date.now()}`,
      label: `${task.label} (copie)`,
      date: format(
        addDays(parse(task.date, 'yyyy-MM-dd', new Date()), 1),
        'yyyy-MM-dd'
      ),
      createdAt: new Date()
    }

    setEvents(current => [...current, copy])
    setSelectedId(copy.id)
    setMenu(null)
    setDialogId(null)
    pushLog(`« ${task.label} » dupliqué`)
  }

  const submitEditor = () => {
    if (!editor) return

    const draft = editor.draft

    if (!draft.label.trim()) {
      setEditor(current => ({ ...current, error: 'Le libellé est requis.' }))
      return
    }

    if (editor.task) {
      setEvents(current =>
        current.map(event =>
          event.id === editor.task.id ? { ...event, ...draft } : event
        )
      )
      pushLog(`« ${draft.label} » modifié`)
    } else {
      const created = {
        ...draft,
        id: `task-${Date.now()}`,
        color: palette[events.length % palette.length],
        createdAt: new Date(),
        createdBy: 'Démo',
        attendees: []
      }

      setEvents(current => [...current, created])
      setSelectedId(created.id)
      pushLog(`« ${draft.label} » créé`)
    }

    setEditor(null)
  }

  const dateLabel = formatTaskDate(
    editor?.draft?.date,
    locale === 'fr' ? 'fr-FR' : locale
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          height: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: 'background.default'
        }}
      >
        <AppBar position="static" color="default" elevation={0}>
          <Toolbar variant="dense" sx={{ gap: 1 }}>
            <CalendarMonthIcon fontSize="small" color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              react-mui-scheduler
            </Typography>
            <Typography variant="caption" color="text.secondary">
              MUI v9 · composants dense · clair/sombre
            </Typography>

            <Box sx={{ flexGrow: 1 }} />

            <Button
              size="small"
              variant="contained"
              startIcon={<EventNoteIcon fontSize="small" />}
              onClick={() =>
                setEditor({ task: null, draft: emptyDraft(), error: '' })
              }
            >
              Nouvelle tâche
            </Button>
            <Tooltip
              title={mode === 'dark' ? 'Passer en clair' : 'Passer en sombre'}
            >
              <IconButton
                size="small"
                color="inherit"
                onClick={() =>
                  setMode(current => (current === 'dark' ? 'light' : 'dark'))
                }
              >
                {mode === 'dark' ? (
                  <Brightness7Icon fontSize="small" />
                ) : (
                  <Brightness4Icon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Toolbar>
          <Divider />
        </AppBar>

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <Box
            component="aside"
            sx={{
              width: 240,
              flexShrink: 0,
              borderRight: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              overflowY: 'auto',
              p: 2
            }}
          >
            <Typography variant="overline" color="text.secondary">
              Affichage
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="mode-select">Vue</InputLabel>
                <Select
                  labelId="mode-select"
                  label="Vue"
                  value={viewMode}
                  onChange={event => {
                    setViewMode(event.target.value)
                    updateOptions({ defaultMode: event.target.value })
                  }}
                >
                  {viewOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel id="week-start-select">Début de semaine</InputLabel>
                <Select
                  labelId="week-start-select"
                  label="Début de semaine"
                  value={weekStart}
                  onChange={event => {
                    setWeekStart(event.target.value)
                    updateOptions({ startWeekOn: event.target.value })
                  }}
                >
                  {weekStartOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel id="transition-select">Transition</InputLabel>
                <Select
                  labelId="transition-select"
                  label="Transition"
                  value={transition}
                  onChange={event => {
                    setTransition(event.target.value)
                    updateOptions({ transitionMode: event.target.value })
                  }}
                >
                  {transitionOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel id="locale-select">Langue</InputLabel>
                <Select
                  labelId="locale-select"
                  label="Langue"
                  value={locale}
                  onChange={event => setLocale(event.target.value)}
                >
                  {localeOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={legacyStyle}
                    onChange={event => setLegacyStyle(event.target.checked)}
                  />
                }
                label={<Typography variant="body2">legacyStyle</Typography>}
              />
            </Stack>
          </Box>

          <Box
            component="main"
            sx={{ flex: 1, minWidth: 0, overflowY: 'auto', p: 2 }}
            onPointerDown={event => {
              pointer.current = { x: event.clientX, y: event.clientY }
            }}
          >
            <Scheduler
              locale={locale}
              events={events}
              legacyStyle={legacyStyle}
              options={options}
              AlertProps={{
                open: false,
                color: 'info',
                severity: 'info',
                message: '',
                showActionButton: false,
                showNotification: false
              }}
              toolbarProps={{
                showSearchBar: true,
                showSwitchModeButtons: true,
                showDatePicker: true,
                showOptions: true
              }}
              onEventsChange={handleEventsChange}
              onTaskClick={(event, task) => {
                if (!task) return

                setSelectedId(task.id)
                openMenu(task, event)
              }}
              onCellClick={(event, row, day) => {
                if (day?.data?.length === 0 && day?.date) {
                  setEditor({
                    task: null,
                    draft: emptyDraft(day.date),
                    error: ''
                  })
                }
              }}
            />
          </Box>

          <Box
            component="aside"
            sx={{
              width: 340,
              flexShrink: 0,
              borderLeft: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              overflowY: 'auto',
              p: 2
            }}
          >
            <Typography variant="overline" color="text.secondary">
              Tâche sélectionnée
            </Typography>

            {selected ? (
              <Paper variant="outlined" sx={{ p: 1.5, mt: 1 }}>
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 8,
                      height: 40,
                      borderRadius: 1,
                      flexShrink: 0,
                      bgcolor: selected.color || 'primary.main'
                    }}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2" noWrap>
                      {selected.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatTaskDate(
                        selected.date,
                        locale === 'fr' ? 'fr-FR' : locale
                      )}{' '}
                      · {selected.startHour} – {selected.endHour}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    aria-label="Actions de la tâche"
                    onClick={event => openMenu(selected, event)}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Stack>

                {selected.description ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    {selected.description}
                  </Typography>
                ) : null}

                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mt: 1 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Participants
                  </Typography>
                  {selected.attendees?.length ? (
                    <AvatarGroup
                      max={4}
                      sx={{
                        '& .MuiAvatar-root': {
                          width: 22,
                          height: 22,
                          fontSize: 10
                        }
                      }}
                    >
                      {selected.attendees.map((attendee, index) => (
                        <Tooltip
                          key={`${attendee.name}-${index}`}
                          title={attendee.name}
                        >
                          <Avatar
                            alt={attendee.name}
                            sx={{ bgcolor: attendee.color }}
                          >
                            {initials(attendee.name)}
                          </Avatar>
                        </Tooltip>
                      ))}
                    </AvatarGroup>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      Aucun
                    </Typography>
                  )}
                </Stack>

                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<EditIcon fontSize="small" />}
                    onClick={() =>
                      setEditor({
                        task: selected,
                        draft: {
                          label: selected.label,
                          date: selected.date,
                          startHour: selected.startHour,
                          endHour: selected.endHour,
                          groupLabel: selected.groupLabel ?? '',
                          description: selected.description ?? ''
                        },
                        error: ''
                      })
                    }
                  >
                    Modifier
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    startIcon={<DeleteSweepIcon fontSize="small" />}
                    onClick={() => deleteTask(selected)}
                  >
                    Supprimer
                  </Button>
                </Stack>
              </Paper>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Clique une tâche : son menu s’ouvre au pointeur et son détail
                s’affiche ici.
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography variant="overline" color="text.secondary">
              Journal
            </Typography>
            <Stack spacing={0.5} sx={{ mt: 1 }} aria-live="polite">
              {log.map((entry, index) => (
                <Typography
                  key={`${entry}-${index}`}
                  variant="caption"
                  sx={{
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    bgcolor: 'action.hover'
                  }}
                >
                  {entry}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Box>

        <Menu
          open={Boolean(menu)}
          onClose={() => setMenu(null)}
          anchorReference="anchorPosition"
          anchorPosition={menu ? { top: menu.y, left: menu.x } : undefined}
          MenuListProps={{ dense: true }}
        >
          <MenuItem
            onClick={() => {
              setDialogId(menu.task.id)
              setMenu(null)
            }}
          >
            <ListItemIcon>
              <EventNoteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Voir le détail</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => {
              const task = menu.task

              setMenu(null)
              setEditor({
                task,
                draft: {
                  label: task.label,
                  date: task.date,
                  startHour: task.startHour,
                  endHour: task.endHour,
                  groupLabel: task.groupLabel ?? '',
                  description: task.description ?? ''
                },
                error: ''
              })
            }}
          >
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Modifier</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => duplicateTask(menu.task)}>
            <ListItemIcon>
              <EventNoteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Dupliquer</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem
            onClick={() => deleteTask(menu.task)}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteSweepIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Supprimer</ListItemText>
          </MenuItem>
        </Menu>

        <Dialog
          open={Boolean(dialogTask)}
          onClose={() => setDialogId(null)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: dialogTask?.color || 'primary.main'
              }}
            />
            {dialogTask?.label}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary">
                {formatTaskDate(
                  dialogTask?.date,
                  locale === 'fr' ? 'fr-FR' : locale
                )}{' '}
                · {dialogTask?.startHour} – {dialogTask?.endHour}
              </Typography>
              {dialogTask?.description ? (
                <Typography variant="body2">
                  {dialogTask.description}
                </Typography>
              ) : null}
              <Typography variant="caption" color="text.secondary">
                Groupe : {dialogTask?.groupLabel ?? 'Non assigné'}
              </Typography>
              {dialogTask?.attendees?.length ? (
                <AvatarGroup
                  max={6}
                  sx={{
                    '& .MuiAvatar-root': { width: 26, height: 26, fontSize: 11 }
                  }}
                >
                  {dialogTask.attendees.map((attendee, index) => (
                    <Tooltip
                      key={`${attendee.name}-${index}`}
                      title={attendee.name}
                    >
                      <Avatar
                        alt={attendee.name}
                        sx={{ bgcolor: attendee.color }}
                      >
                        {initials(attendee.name)}
                      </Avatar>
                    </Tooltip>
                  ))}
                </AvatarGroup>
              ) : null}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              color="error"
              onClick={() => {
                const task = dialogTask
                setDialogId(null)
                deleteTask(task)
              }}
            >
              Supprimer
            </Button>
            <Button
              onClick={() => {
                const task = dialogTask

                setDialogId(null)
                setEditor({
                  task,
                  draft: {
                    label: task.label,
                    date: task.date,
                    startHour: task.startHour,
                    endHour: task.endHour,
                    groupLabel: task.groupLabel ?? '',
                    description: task.description ?? ''
                  },
                  error: ''
                })
              }}
            >
              Modifier
            </Button>
            <Button variant="contained" onClick={() => setDialogId(null)}>
              Fermer
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={Boolean(editor)}
          onClose={() => setEditor(null)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>
            {editor?.task ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={1.5} sx={{ pt: 0.5 }}>
              <TextField
                autoFocus
                label="Libellé"
                value={editor?.draft?.label ?? ''}
                error={Boolean(editor?.error)}
                helperText={editor?.error}
                onChange={event =>
                  setEditor(current => ({
                    ...current,
                    draft: { ...current.draft, label: event.target.value },
                    error: ''
                  }))
                }
              />
              <TextField
                label="Date"
                type="date"
                value={editor?.draft?.date ?? ''}
                slotProps={{ inputLabel: { shrink: true } }}
                onChange={event =>
                  setEditor(current => ({
                    ...current,
                    draft: { ...current.draft, date: event.target.value }
                  }))
                }
              />
              <Stack direction="row" spacing={1}>
                <TextField
                  label="Début"
                  value={editor?.draft?.startHour ?? ''}
                  onChange={event =>
                    setEditor(current => ({
                      ...current,
                      draft: { ...current.draft, startHour: event.target.value }
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Fin"
                  value={editor?.draft?.endHour ?? ''}
                  onChange={event =>
                    setEditor(current => ({
                      ...current,
                      draft: { ...current.draft, endHour: event.target.value }
                    }))
                  }
                  fullWidth
                />
              </Stack>
              <TextField
                label="Groupe"
                value={editor?.draft?.groupLabel ?? ''}
                onChange={event =>
                  setEditor(current => ({
                    ...current,
                    draft: { ...current.draft, groupLabel: event.target.value }
                  }))
                }
              />
              <TextField
                label="Description"
                value={editor?.draft?.description ?? ''}
                multiline
                minRows={2}
                onChange={event =>
                  setEditor(current => ({
                    ...current,
                    draft: { ...current.draft, description: event.target.value }
                  }))
                }
              />
              <Typography variant="caption" color="text.secondary">
                {dateLabel}
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditor(null)}>Annuler</Button>
            <Button variant="contained" onClick={submitEditor}>
              Enregistrer
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  )
}
