import React, { useState } from 'react'
import { getMonth, getYear, parse } from 'date-fns'
import { useTheme } from '@mui/material/styles'
import {
  Grid,
  Box,
  Stack,
  InputLabel,
  MenuItem,
  FormControl,
  Select
} from '@mui/material'
import Scheduler from 'react-mui-scheduler'
import './index.css'

// Exemples calés sur le mois courant : ils restent visibles quelle que soit
// la date d'ouverture de la démo.
const today = new Date()
const exampleDate = day =>
  `${getYear(today)}-${String(getMonth(today) + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const defaultEvents = [
  {
    id: `event-1`,
    label: 'Medical consultation',
    groupLabel: 'Dr Shaun Murphy',
    user: 'Dr Shaun Murphy',
    color: '#f28f6a',
    startHour: '04:00 AM',
    endHour: '05:00 AM',
    date: exampleDate(1),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer'
  },
  {
    id: `event-2`,
    label: 'Medical consultation',
    groupLabel: 'Dr Claire Brown',
    user: 'Dr Claire Brown',
    color: '#099ce5',
    startHour: '09:00 AM',
    endHour: '10:00 AM',
    date: exampleDate(2),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer'
  },
  {
    id: `event-3`,
    label: 'Medical consultation',
    groupLabel: 'Dr Menlendez Hary',
    user: 'Dr Menlendez Hary',
    color: '#263686',
    startHour: '13:00 PM',
    endHour: '14:00 PM',
    date: exampleDate(4),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer'
  },
  {
    id: `event-4`,
    label: 'Consultation prénatale',
    groupLabel: 'Dr Shaun Murphy',
    user: 'Dr Shaun Murphy',
    color: '#f28f6a',
    startHour: '08:00 AM',
    endHour: '09:00 AM',
    date: exampleDate(28),
    createdAt: new Date(),
    createdBy: 'Kristina Mayer'
  }
]

function App() {
  const theme = useTheme()
  const [task, setTask] = useState()
  const [selectedDay, setSelectedDay] = useState()
  const [mode, setMode] = useState('month')
  const [weekStart, setWeekStart] = useState('mon')
  const [legacyStyle, setLegacyStyle] = useState(false)
  const [locale, setLocale] = useState('en')
  const [events, setEvents] = useState(defaultEvents)
  const [state, setState] = useState({
    options: {
      transitionMode: 'zoom',
      startWeekOn: 'sun',
      defaultMode: 'month'
    },
    alertProps: {
      open: false,
      color: 'info',
      severity: 'info',
      message: "🚀 Let's start with awesome react-mui-scheduler 🔥 🔥 🔥",
      showActionButton: true,
      showNotification: false,
      delay: 1500
    },
    toolbarProps: {
      showSearchBar: true,
      showSwitchModeButtons: true,
      showDatePicker: true,
      showOptions: true
    }
  })

  const handleCellClick = (event, row, day) => {
    if (day?.data?.length === 0) {
    }
  }

  const handleEventClick = (event, task) => {
    setSelectedDay(parse(task?.date, 'yyyy-MM-dd', new Date()))
    setTask(task)
  }

  const handleEventsChange = item => {
    let eventIndex = events.findIndex(e => e.id === item?.id)
    if (eventIndex !== -1) {
      events[eventIndex] = item
      setEvents(Array.from(events))
    }
  }

  const handleAlertCloseButtonClicked = () => {
    setState({
      ...state,
      alertProps: {
        ...state.alertProps,
        message: '',
        open: false
      }
    })
  }

  return (
    <Box
      sx={{
        p: 1,
        display: 'flex',
        flexGrow: 1,
        backgroundColor: theme.palette.background.default
      }}
    >
      {/* `flexGrow` : dans un parent flex, un Grid sans croissance se contente
          de la largeur de son contenu. On ne force pas `width: 100%` car le
          container porte des marges négatives pour `spacing`. */}
      <Grid container spacing={2} alignItems="stretch" sx={{ flexGrow: 1 }}>
        {
          <Grid size={12}>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid size={{ xs: 6, sm: 'grow' }}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="legacyStyle-select">Legacy style</InputLabel>
                  <Select
                    value={legacyStyle}
                    label="legacyStyle"
                    id="legacyStyle-select"
                    labelId="legacyStyle-select"
                    onChange={event =>
                      setLegacyStyle(event.target.value === 'true')
                    }
                  >
                    {['true', 'false'].map(l => (
                      <MenuItem key={l} value={l}>
                        {l}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6, sm: 'grow' }}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="week-start-select">Week start</InputLabel>
                  <Select
                    value={weekStart}
                    label="weekStart"
                    id="week-start-select"
                    labelId="week-start-select"
                    onChange={event => {
                      setWeekStart(event.target.value)
                      state.options.startWeekOn = event.target.value
                      setState({ ...state })
                    }}
                  >
                    {['mon', 'sun'].map(l => (
                      <MenuItem key={l} value={l}>
                        {l}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6, sm: 'grow' }}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="mode-select">Mode</InputLabel>
                  <Select
                    value={mode}
                    label="Mode"
                    id="mode-select"
                    labelId="mode-select"
                    onChange={event => {
                      setMode(event.target.value)
                      state.options.defaultMode = event.target.value
                      setState({ ...state })
                    }}
                  >
                    {['day', 'week', 'month', 'timeline'].map(l => (
                      <MenuItem key={l} value={l}>
                        {l}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6, sm: 'grow' }}>
                <FormControl size="small" fullWidth>
                  <InputLabel id="locale-select">Locale</InputLabel>
                  <Select
                    value={locale}
                    label="Locale"
                    id="locale-select"
                    labelId="locale-select"
                    onChange={event => {
                      setLocale(event.target.value)
                    }}
                  >
                    {['ar', 'de', 'en', 'es', 'fr', 'ja', 'ko', 'zh'].map(l => (
                      <MenuItem key={l} value={l}>
                        {l}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            {
              <Scheduler
                locale={locale}
                events={events}
                legacyStyle={legacyStyle}
                options={state?.options}
                AlertProps={state?.alertProps}
                toolbarProps={state?.toolbarProps}
                onEventsChange={handleEventsChange}
                onCellClick={handleCellClick}
                onTaskClick={handleEventClick}
                onAlertCloseButtonClicked={handleAlertCloseButtonClicked}
              />
            }
          </Grid>
        }
      </Grid>
    </Box>
  )
}

export default App
