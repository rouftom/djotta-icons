import React, { useMemo, useState } from 'react'
import {
  Alert,
  AppBar,
  Box,
  Chip,
  CssBaseline,
  Divider,
  FormControlLabel,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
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
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import FileUpload from 'react-mui-fileuploader'

import { buildTheme } from './theme'

const formatSize = (size = 0) =>
  size > 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(2)} Mo`
    : `${(size / 1024).toFixed(1)} Ko`

export default function App() {
  const [mode, setMode] = useState('light')
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [files, setFiles] = useState([])
  const [error, setError] = useState(null)
  const [multiFile, setMultiFile] = useState(true)
  const [cards, setCards] = useState(false)
  const [getBase64, setGetBase64] = useState(false)
  const [maxFileSize, setMaxFileSize] = useState(10)
  const [acceptedType, setAcceptedType] = useState('*/*')

  const theme = useMemo(() => buildTheme(mode), [mode])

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
            <CloudUploadIcon fontSize="small" color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              react-mui-fileuploader
            </Typography>
            <Typography variant="caption" color="text.secondary">
              MUI v9 · React 19 · composants dense
            </Typography>

            <Box sx={{ flexGrow: 1 }} />

            <Chip
              size="small"
              variant="outlined"
              label={`${files.length} fichier(s)`}
            />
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
            <Tooltip
              title={leftOpen ? 'Masquer les options' : 'Afficher les options'}
            >
              <IconButton
                size="small"
                color="inherit"
                aria-label={
                  leftOpen ? 'Masquer les options' : 'Afficher les options'
                }
                aria-pressed={leftOpen}
                onClick={() => setLeftOpen(current => !current)}
              >
                {leftOpen ? (
                  <ChevronLeftIcon fontSize="small" />
                ) : (
                  <ChevronRightIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <Tooltip
              title={
                rightOpen ? 'Masquer les fichiers' : 'Afficher les fichiers'
              }
            >
              <IconButton
                size="small"
                color="inherit"
                aria-label={
                  rightOpen ? 'Masquer les fichiers' : 'Afficher les fichiers'
                }
                aria-pressed={rightOpen}
                onClick={() => setRightOpen(current => !current)}
              >
                {rightOpen ? (
                  <ChevronRightIcon fontSize="small" />
                ) : (
                  <ChevronLeftIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Toolbar>
          <Divider />
        </AppBar>

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* Colonne d'options */}
          <Box
            component="aside"
            aria-hidden={!leftOpen}
            inert={!leftOpen}
            sx={{
              width: leftOpen ? 260 : 0,
              flexShrink: 0,
              borderRight: leftOpen ? 1 : 0,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              overflow: 'hidden',
              transition: 'width 200ms ease'
            }}
          >
            <Box sx={{ width: 260, height: '100%', overflowY: 'auto', p: 2 }}>
              <Typography variant="overline" color="text.secondary">
                Options
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={multiFile}
                      onChange={event => setMultiFile(event.target.checked)}
                    />
                  }
                  label="multiFile"
                />
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={getBase64}
                      onChange={event => setGetBase64(event.target.checked)}
                    />
                  }
                  label="getBase64"
                />
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={cards}
                      onChange={event => setCards(event.target.checked)}
                    />
                  }
                  label="filesLayout = cards"
                />
                <TextField
                  label="maxFileSize (Mo)"
                  type="number"
                  value={maxFileSize}
                  onChange={event => setMaxFileSize(Number(event.target.value))}
                  fullWidth
                />
                <TextField
                  label="acceptedType"
                  value={acceptedType}
                  onChange={event => setAcceptedType(event.target.value)}
                  fullWidth
                />

                <Divider sx={{ my: 1 }} />

                <Typography variant="caption" color="text.secondary">
                  Extensions autorisées
                </Typography>
                <Stack
                  direction="row"
                  spacing={0.5}
                  useFlexGap
                  sx={{ flexWrap: 'wrap' }}
                >
                  {['jpg', 'jpeg', 'png', 'pdf'].map(extension => (
                    <Chip key={extension} size="small" label={extension} />
                  ))}
                </Stack>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ pt: 1 }}
                >
                  La zone de dépôt prend un fond doux teinté par la primaire du
                  thème, sans bordure, et garde le glisser-déposer actif. «
                  filesLayout = cards » range les pièces jointes en cartes sur
                  une, deux ou trois colonnes.
                </Typography>
              </Stack>
            </Box>
          </Box>

          {/* Zone principale */}
          <Box
            component="main"
            sx={{ flex: 1, minWidth: 0, overflowY: 'auto', p: 2 }}
          >
            <FileUpload
              title="Mes fichiers"
              header="[Déposer ici]"
              leftLabel="ou"
              rightLabel="pour choisir des fichiers"
              buttonLabel="parcourir"
              buttonRemoveLabel="Tout retirer"
              multiFile={multiFile}
              getBase64={getBase64}
              maxFileSize={maxFileSize}
              maxUploadFiles={0}
              maxFilesContainerHeight={420}
              filesLayout={cards ? 'cards' : 'list'}
              acceptedType={acceptedType}
              errorSizeMessage="Le fichier dépasse la taille maximale autorisée."
              allowedExtensions={['jpg', 'jpeg', 'png', 'pdf']}
              onError={message => setError(message)}
              onFilesChange={nextFiles => setFiles([...nextFiles])}
              onContextReady={() => {}}
              ContainerProps={{ elevation: 0, variant: 'outlined' }}
              PlaceholderImageDimension={{
                xs: { width: 72, height: 72 },
                sm: { width: 96, height: 96 },
                md: { width: 120, height: 120 },
                lg: { width: 140, height: 140 }
              }}
            />

            {error && (
              <Alert
                severity="error"
                sx={{ mt: 2 }}
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}
          </Box>

          {/* Colonne des fichiers reçus */}
          <Box
            component="aside"
            aria-hidden={!rightOpen}
            inert={!rightOpen}
            sx={{
              width: rightOpen ? 320 : 0,
              flexShrink: 0,
              borderLeft: rightOpen ? 1 : 0,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              overflow: 'hidden',
              transition: 'width 200ms ease'
            }}
          >
            <Box sx={{ width: 320, height: '100%', overflowY: 'auto', p: 2 }}>
              <Typography variant="overline" color="text.secondary">
                Fichiers reçus ({files.length})
              </Typography>
              <Divider sx={{ mb: 1 }} />

              {files.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Aucun fichier pour le moment. Dépose un document dans la zone
                  centrale : son nom, sa taille et son type apparaissent ici.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {files.map((file, index) => (
                    <ListItem
                      key={`${file.name}-${index}`}
                      disableGutters
                      divider
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <InsertDriveFileIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={file.name}
                        primaryTypographyProps={{
                          variant: 'body2',
                          noWrap: true
                        }}
                        secondary={`${formatSize(file.size)} · ${
                          file.type || 'type inconnu'
                        }`}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}
