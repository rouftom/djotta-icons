import { forwardRef, useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import {
  Box,
  Grid,
  IconButton,
  Paper,
  Slide,
  SpeedDial,
  SpeedDialAction,
  Tooltip
} from '@mui/material'
import type { TransitionProps } from '@mui/material/transitions'
import { blue } from '@mui/material/colors'
import { styled } from '@mui/material/styles'
import Build from '@mui/icons-material/Build'
import CropFree from '@mui/icons-material/CropFree'
import Link from '@mui/icons-material/Link'
import Mic from '@mui/icons-material/Mic'
import MicOff from '@mui/icons-material/MicOff'
import PermPhoneMsg from '@mui/icons-material/PermPhoneMsg'
import PhotoCamera from '@mui/icons-material/PhotoCamera'
import QuestionAnswer from '@mui/icons-material/QuestionAnswer'
import SettingsBrightness from '@mui/icons-material/SettingsBrightness'
import Subscriptions from '@mui/icons-material/Subscriptions'
import SupervisedUserCircle from '@mui/icons-material/SupervisedUserCircle'
import Videocam from '@mui/icons-material/Videocam'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

import SelfieDialog from './SelfieDialog'

declare global {
  interface Window {
    stream?: MediaStream
    webkitAudioContext?: typeof AudioContext
  }
}

const PREFIX = 'Media'

const classes = {
  root: `${PREFIX}-root`,
  padding: `${PREFIX}-padding`,
  margin: `${PREFIX}-margin`,
  button: `${PREFIX}-button`,
  videoDimDefault: `${PREFIX}-videoDimDefault`,
  coverBackground: `${PREFIX}-coverBackground`,
  input: `${PREFIX}-input`,
  speedDial: `${PREFIX}-speedDial`,
  exampleWrapper: `${PREFIX}-exampleWrapper`
}

const StyledBox = styled(Box)(({ theme }) => ({
  [`&.${classes.root}`]: {
    flexGrow: 1,
    transform: 'translateZ(0px)'
  },

  [`& .${classes.padding}`]: {
    padding: theme.spacing(2)
  },

  [`& .${classes.margin}`]: {
    margin: theme.spacing(2)
  },

  [`& .${classes.button}`]: {
    margin: theme.spacing(1)
  },

  [`& .${classes.videoDimDefault}`]: {
    background: blue[100]
  },

  [`& .${classes.coverBackground}`]: {
    background: '#F5F5F5'
  },

  [`& .${classes.input}`]: {
    display: 'none'
  },

  [`& .${classes.speedDial}`]: {
    position: 'absolute',
    '&.MuiSpeedDial-directionUp, &.MuiSpeedDial-directionLeft': {
      bottom: theme.spacing(2),
      right: theme.spacing(2)
    },
    '&.MuiSpeedDial-directionDown, &.MuiSpeedDial-directionRight': {
      top: theme.spacing(2),
      left: theme.spacing(2)
    }
  },

  [`& .${classes.exampleWrapper}`]: {
    marginTop: theme.spacing(3)
  }
}))

const Transition = forwardRef<
  unknown,
  TransitionProps & { children: ReactElement }
>(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

interface MediaState {
  speedDialOpen: boolean
  mute: boolean
  hideVideoStrem: boolean
  selfieDialogOpen: boolean
  screenshotBase64?: string
  filters: string[]
  filterIndex: number
  audio: {
    analyseur: AnalyserNode | null
    distorsion: WaveShaperNode | null
    gainVolume: GainNode | null
    filtreAccordable: BiquadFilterNode | null
  }
}

function Media() {
  const [state, setState] = useState<MediaState>({
    speedDialOpen: false,
    mute: false,
    hideVideoStrem: false,
    selfieDialogOpen: false,
    filters: [
      'grayscale',
      'sepia',
      'blur',
      'brightness',
      'contrast',
      'hue-rotate',
      'hue-rotate2',
      'hue-rotate3',
      'saturate',
      'invert',
      ''
    ],
    filterIndex: 0,
    audio: {
      analyseur: null,
      distorsion: null,
      gainVolume: null,
      filtreAccordable: null
    }
  })

  const hasVideoMedia = () => {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  }

  const hasAudioMedia = () => {
    return window.AudioContext ?? window.webkitAudioContext
  }

  const enableMedias = () => {
    const AudioContextConstructor = hasAudioMedia()

    if (hasVideoMedia() && AudioContextConstructor) {
      const contexteAudio = new AudioContextConstructor()
      const analyseur = contexteAudio.createAnalyser()
      const distorsion = contexteAudio.createWaveShaper()
      const gainVolume = contexteAudio.createGain()
      const filtreAccordable = contexteAudio.createBiquadFilter()

      const constraints: MediaStreamConstraints = { video: true, audio: true }
      const video = document.querySelector<HTMLVideoElement>(
        '#user-video-recorder'
      )

      void navigator.mediaDevices.getUserMedia(constraints).then(stream => {
        window.stream = stream
        if (video) {
          video.srcObject = stream
          video.addEventListener('progress', () => {})
        }

        // TODO complete this section to record a video
        /*
          var recordedChunks = []
          var options = { mimeType: "video/webm codecs=vp9" }
          let mediaRecorder = new MediaRecorder(stream)
          mediaRecorder.ondataavailable = handleDataAvailable
          mediaRecorder.start()
          function handleDataAvailable(event) {
              console.log("data-available")
              if (event.data.size > 0) {
                  recordedChunks.push(event.data)
                  //console.log(recordedChunks)
              } else {
                  // ...
              }
          }
          function download() {
            var blob = new Blob(recordedChunks, {
              type: "video/webm"
            })
            var url = URL.createObjectURL(blob)
            var a = document.createElement("a")
            document.body.appendChild(a)
            a.style = "display: none"
            a.href = url
            a.download = "test.webm"
            a.click()
            window.URL.revokeObjectURL(url)
          }
          */

        const microphone = contexteAudio.createMediaStreamSource(stream)
        const filter = contexteAudio.createBiquadFilter()
        // microphone -> filter -> destination
        microphone.connect(filter)
        filter.connect(contexteAudio.destination)

        setState({
          ...state,
          audio: {
            analyseur,
            distorsion,
            gainVolume,
            filtreAccordable
          }
        })
      })
    } else {
      alert('getUserMedia() is not supported by your browser')
    }
  }

  const handleSpeedDialClose = () => {
    setState({ ...state, speedDialOpen: false })
  }

  const handleSpeedDialOpen = () => {
    setState({ ...state, speedDialOpen: true })
  }

  const handleMicState = () => {
    if (!window.stream) {
      return console.log('stream are not available')
    }

    const tracks = window.stream.getTracks()

    tracks.forEach(track => {
      if (track.kind === 'audio') {
        track.enabled = !track.enabled
        setState({ ...state, mute: !state.mute })
        console.log('Mic mute mode is now: ' + track.enabled)
      }
    })
  }

  const handleVidState = () => {
    if (!window.stream) {
      return console.log('stream are not available')
    }

    const tracks = window.stream.getTracks()
    const video = document.querySelector<HTMLVideoElement>(
      '#user-video-recorder'
    )

    tracks.forEach(track => {
      if (track.kind === 'video') {
        if (!track.enabled) {
          track.enabled = true

          enableMedias()

          setState({ ...state, hideVideoStrem: false })
        } else {
          track.stop()
          track.enabled = false
          setState({ ...state, hideVideoStrem: true })
        }
      }
    })

    if (video) {
      video.srcObject = null
    }
  }

  const handleSPAction = (action: string) => {
    if (action === 'Enable sound' || action === 'Mute') {
      handleMicState()
      return
    }

    if (action === 'Screenshot') {
      const canvas =
        document.querySelector<HTMLCanvasElement>('#screenshot-canvas')
      const video = document.querySelector<HTMLVideoElement>(
        '#user-video-recorder'
      )

      if (!canvas) {
        return console.log('Screenshot canvas not found')
      }

      if (!video) {
        return console.log('Video recorder not found')
      }

      const context = canvas.getContext('2d')
      if (!context) {
        return console.log('Screenshot context not found')
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0)

      setState({
        ...state,
        screenshotBase64: canvas.toDataURL('image/webp')
      })

      handleSelfieDialogOpen()
    }
  }

  const handleSelfieDialogOpen = () => {
    setState({ ...state, selfieDialogOpen: true })
  }

  const handleSelfieDialogClose = () => {
    setState({ ...state, selfieDialogOpen: false })
  }

  const changeFilter = () => {
    const { filters, filterIndex } = state

    const video = document.querySelector<HTMLElement>('#user-video-recorder')

    if (!video) {
      return console.log('Video recorder not found')
    }

    video.className = filters[filterIndex % filters.length]

    setState({ ...state, filterIndex: filterIndex + 1 })
  }

  useEffect(() => {
    enableMedias()
  }, [])

  const value = 8

  const actions = [
    {
      icon: state.mute ? <Mic /> : <MicOff />,
      name: state.mute ? 'Enable sound' : 'Mute'
    },
    { icon: <PhotoCamera />, name: 'Screenshot' },
    { icon: <SettingsBrightness />, name: 'Filters' },
    { icon: <CropFree />, name: 'Full screen' },
    { icon: <QuestionAnswer />, name: 'Start chat' }
  ]

  const friendsMinified = [1, 2, 3, 4].map(r => (
    <Paper
      key={`min-vid-${r}`}
      elevation={1}
      className={`${classes.margin} friend-video-minified`}
    >
      <video
        autoPlay
        width="100%"
        height="100%"
        className={`friend-video-minified ${classes.videoDimDefault}`}
      />
    </Paper>
  ))

  return (
    <StyledBox className={classes.root}>
      <Grid
        container
        spacing={0}
        sx={{ justifyContent: 'center', alignItems: 'center' }}
      >
        <Grid size={12}>
          <Box
            sx={{ height: '100vh' }}
            className={`${classes.coverBackground}`}
          >
            <Grid
              container
              spacing={0}
              sx={{ justifyContent: 'center' }}
              style={{ paddingTop: (value + 1) * 10 }}
            >
              <Grid size={{ xs: 12, sm: 12, md: 6 }}>
                <Grid size={12} className="user-video-container">
                  <video
                    autoPlay
                    id="user-video-recorder"
                    className={`${classes.videoDimDefault} user-video-cover`}
                  />
                </Grid>

                <Grid size={12} style={{ textAlign: 'center' }}>
                  <Tooltip title="Nouvelle conférence">
                    <IconButton
                      id="btn-conference"
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      <SupervisedUserCircle />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Appel video">
                    <IconButton
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      <Videocam />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Appel audio">
                    <IconButton
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      <PermPhoneMsg />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Change filter">
                    <IconButton
                      onClick={changeFilter}
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      <Subscriptions />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Lien d'invitation">
                    <IconButton
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      <Link />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Arrêter la caméra">
                    <IconButton
                      onClick={handleVidState}
                      className={classes.button}
                      aria-label="Joindre un fichier"
                    >
                      {state.hideVideoStrem ? (
                        <Visibility />
                      ) : (
                        <VisibilityOff />
                      )}
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>

              <Grid
                size={{ xs: 12, sm: 12, md: 2 }}
                style={{ paddingTop: 0 }}
                className={classes.padding}
              >
                {friendsMinified}
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>

      <Box className={classes.exampleWrapper}>
        <SpeedDial
          hidden={false}
          icon={<Build />}
          direction="up"
          open={state.speedDialOpen}
          onOpen={handleSpeedDialOpen}
          ariaLabel="SpeedDial example"
          className={classes.speedDial}
          onClose={handleSpeedDialClose}
        >
          {actions.map((action, index) => (
            <SpeedDialAction
              icon={action.icon}
              title={action.name}
              onClick={handleSpeedDialClose}
              key={`${action.name}-${index}`}
              onClickCapture={handleSPAction.bind(null, action.name)}
            />
          ))}
        </SpeedDial>

        <canvas id="screenshot-canvas" style={{ display: 'none' }} />

        <SelfieDialog
          Transition={Transition}
          open={state.selfieDialogOpen}
          handleClose={handleSelfieDialogClose}
          screenshotBase64={state.screenshotBase64}
        />
      </Box>
    </StyledBox>
  )
}

export default Media
