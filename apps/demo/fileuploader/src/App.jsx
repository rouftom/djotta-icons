import React, { useState } from 'react'
import {
  Alert,
  AppBar,
  Box,
  Container,
  Divider,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Typography
} from '@mui/material'
import FileUpload from 'react-mui-fileuploader'

const formatSize = (size = 0) =>
  size > 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(2)} Mb`
    : `${(size / 1024).toFixed(2)} Kb`

export default function App() {
  const [files, setFiles] = useState([])
  const [error, setError] = useState(null)
  const [multiFile, setMultiFile] = useState(true)
  const [getBase64, setGetBase64] = useState(false)
  const [maxFileSize, setMaxFileSize] = useState(10)
  const [acceptedType, setAcceptedType] = useState('*/*')

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100', pb: 6 }}>
      <AppBar position="static" color="default">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            react-mui-fileuploader
          </Typography>
          <Typography variant="caption" color="text.secondary">
            MUI v9 · React 19
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ pt: 4 }}>
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Options
            </Typography>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ alignItems: { sm: 'center' } }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={multiFile}
                    onChange={event => setMultiFile(event.target.checked)}
                  />
                }
                label="multiFile"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={getBase64}
                    onChange={event => setGetBase64(event.target.checked)}
                  />
                }
                label="getBase64"
              />
              <TextField
                size="small"
                type="number"
                label="maxFileSize (Mb)"
                value={maxFileSize}
                onChange={event => setMaxFileSize(Number(event.target.value))}
                sx={{ width: 160 }}
              />
              <TextField
                size="small"
                label="acceptedType"
                value={acceptedType}
                onChange={event => setAcceptedType(event.target.value)}
                sx={{ width: 160 }}
              />
            </Stack>
          </Paper>

          <FileUpload
            title="My awesome file uploader"
            header="[Drag to drop]"
            leftLabel="or"
            rightLabel="to select files"
            buttonLabel="click here"
            buttonRemoveLabel="Remove all"
            multiFile={multiFile}
            getBase64={getBase64}
            maxFileSize={maxFileSize}
            maxUploadFiles={0}
            maxFilesContainerHeight={357}
            acceptedType={acceptedType}
            errorSizeMessage="fill it or remove it to use the default error message"
            allowedExtensions={['jpg', 'jpeg', 'png', 'pdf']}
            onError={message => setError(message)}
            onFilesChange={nextFiles => setFiles([...nextFiles])}
            onContextReady={() => {}}
            ContainerProps={{ elevation: 0, variant: 'outlined' }}
            PlaceholderImageDimension={{
              xs: { width: 96, height: 96 },
              sm: { width: 128, height: 128 },
              md: { width: 164, height: 164 },
              lg: { width: 192, height: 192 }
            }}
          />

          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Fichiers reçus ({files.length})
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {files.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Aucun fichier pour le moment.
              </Typography>
            ) : (
              <List dense>
                {files.map((file, index) => (
                  <ListItem key={`${file.name}-${index}`} disableGutters>
                    <ListItemText
                      primary={file.name}
                      secondary={`${formatSize(file.size)} · ${
                        file.type || 'type inconnu'
                      }`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Stack>
      </Container>
    </Box>
  )
}
