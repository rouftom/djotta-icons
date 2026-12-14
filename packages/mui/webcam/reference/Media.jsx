import React, { useState, useRef, useEffect } from 'react'
import { styled } from '@mui/material/styles'
import {
  Grid, 
  Tooltip, 
  Box, 
  IconButton, 
  Paper,
  SpeedDial,
  SpeedDialAction, 
  Slide, 
  SpeedDialIcon
} from '@mui/material'
import Link from '@mui/icons-material/Link'
import { blue } from "@mui/material/colors"
import SelfieDialog from "./SelfieDialog"
import { makeStyles, withStyles } from "@mui/material/styles"

import Mic from '@mui/icons-material/Mic'
import Build from '@mui/icons-material/Build'
import MicOff from '@mui/icons-material/MicOff'
import SaveIcon from '@mui/icons-material/Save'
import PrintIcon from '@mui/icons-material/Print'
import ShareIcon from '@mui/icons-material/Share'
import CropFree from '@mui/icons-material/CropFree'
import Videocam from '@mui/icons-material/Videocam'
import Visibility from '@mui/icons-material/Visibility'
import FavoriteIcon from '@mui/icons-material/Favorite'
import Description from '@mui/icons-material/Description'
import PhotoCamera from '@mui/icons-material/PhotoCamera'
import VideocamOff from '@mui/icons-material/VideocamOff'
import PermPhoneMsg from '@mui/icons-material/PermPhoneMsg'
import VoiceOverOff from '@mui/icons-material/VoiceOverOff'
import PermCameraMic from '@mui/icons-material/PermCameraMic'
import Subscriptions from '@mui/icons-material/Subscriptions'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import SettingsVoice from '@mui/icons-material/SettingsVoice'
import QuestionAnswer from '@mui/icons-material/QuestionAnswer'
import FileCopyIcon from '@mui/icons-material/FileCopyOutlined'
import RecordVoiceOver from '@mui/icons-material/RecordVoiceOver'
import SettingsBrightness from '@mui/icons-material/SettingsBrightness'
import SupervisedUserCircle from '@mui/icons-material/SupervisedUserCircle'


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

const StyledBox = styled(Box)((
  {
    theme
  }
) => ({
  [`&.${classes.root}`]: {
    flexGrow: 1,
    transform: 'translateZ(0px)',
    //padding: theme.spacing(2),
  },

  [`& .${classes.padding}`]: {
    padding: theme.spacing(2),
  },

  [`& .${classes.margin}`]: {
    margin: theme.spacing(2),
  },

  [`& .${classes.button}`]: {
    margin: theme.spacing(1),
  },

  [`& .${classes.videoDimDefault}`]: {
    background: blue[100]
  },

  [`& .${classes.coverBackground}`]: {
    background: '#F5F5F5',
  },

  [`& .${classes.input}`]: {
    display: 'none',
  },

  [`& .${classes.speedDial}`]: {
    position: 'absolute',
    '&.MuiSpeedDial-directionUp, &.MuiSpeedDial-directionLeft': {
      bottom: theme.spacing(2),
      right: theme.spacing(2),
    },
    '&.MuiSpeedDial-directionDown, &.MuiSpeedDial-directionRight': {
      top: theme.spacing(2),
      left: theme.spacing(2),
    },
  },

  [`& .${classes.exampleWrapper}`]: {
    //position: 'relative',
    marginTop: theme.spacing(3),
    //height: 380,
  }
}))

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

function Media(props) {

  const [state, setState] = useState({
    direction: 'row',
    justify: 'center',
    alignItems: 'center',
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
    return (window.AudioContext || window.webkitAudioContext)
  }

  const enableMedias = () => {
    const self = this
    const VIDEO_FRAME = 3
    const VIDEO_INTERVAL = 3000

    if (hasVideoMedia() && hasAudioMedia()) {
      // Audio
      const contexteAudio = new (window.AudioContext || window.webkitAudioContext)()
      let analyseur = contexteAudio.createAnalyser()
      let distorsion = contexteAudio.createWaveShaper()
      let gainVolume = contexteAudio.createGain()
      let filtreAccordable = contexteAudio.createBiquadFilter()

      // Video
      const constraints = { video: true, audio: true }
      const video = document.querySelector('#user-video-recorder')

      navigator
        .mediaDevices
        .getUserMedia(constraints)
        .then((stream) => {
          // make stream available in console and video tag
          window.stream = stream
          video.srcObject = stream

          video.addEventListener('progress', (event) => {
            // console.log(self.getMediaData())
          })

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
              analyseur: analyseur,
              distorsion: distorsion,
              gainVolume: gainVolume,
              filtreAccordable: filtreAccordable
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

  const handleMicState = (event) => {
    if (!window.stream) {
      return console.log("stream are not available")
    }

    const tracks = window.stream.getTracks()

    tracks.forEach(function(track) {
      if (track.kind === 'audio') {

        track.enabled = !track.enabled
        setState({ ...state, mute: !state.mute })
        console.log("Mic mute mode is now: " + track.enabled)

      }
    })
  }

  const handleVidState = (event) => {
    if (!window.stream) {
      return console.log("stream are not available")
    }

    const tracks = window.stream.getTracks()
    const video = document.querySelector('#user-video-recorder')

    tracks.forEach(function(track) {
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

    video.srcObject = null
  }

  const handleSPAction = (action) => {
    if (action === 'Enable sound' || action === 'Mute') {
      return handleMicState()
    }

    if (action === 'Screenshot') {
      const canvas = document.querySelector('#screenshot-canvas')
      const video = document.querySelector('#user-video-recorder')

      if (!canvas) {
        return console.log("Screenshot canvas not found")
      }

      if (!video) {
        return console.log("Video recorder not found")
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)

      setState({
        ...state,
        screenshotBase64: canvas.toDataURL('image/webp')
      })

      handleSelfieDialogOpen()
    }

    if (action === 'Filters') {

    }

    if (action === 'Full screen') {

    }

    if (action === 'Start chat') {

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

    const video = document.querySelector('#user-video-recorder')

    if (!video) {
      return console.log("Video recorder not found")
    }

    video.className = filters[filterIndex % filters.length]

    setState({ ...state, filterIndex: filterIndex+1 })
  }

  const getMediaData = () => {
    const video = document.querySelector('#user-video-recorder')
    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)

    return canvas.toDataURL('image/png')
  }

  useEffect(() => {
    enableMedias()
  }, [])

  let value = 8

  const actions = [
    {
      icon: state.mute ? <Mic /> : <MicOff />,
      name: state.mute ? 'Enable sound' : 'Mute'
    },
    { icon: <PhotoCamera />, name: 'Screenshot' },
    { icon: <SettingsBrightness />, name: 'Filters' },
    { icon: <CropFree />, name: 'Full screen' },
    { icon: <QuestionAnswer />, name: 'Start chat' },
  ]

  let friendsMinified = []
    
  [(1, 2, 3, 4)].map((r) => {
    friendsMinified.push(
      {
        name: 'min-vid-' + r,
        element: (
          <Paper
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
        )
      }
    )
  })

  return (
    <StyledBox className={classes.root}>
      <Grid
        container
        spacing={0}
        justify="center"
        alignItems="center"
        sx={{ /*paddingTop: (value + 1) * 10*/ }}
      >
        <Grid item xs={12}>
          <Box
            sx={{height: '100vh'}}
            className={`${classes.coverBackground}`}
          >
            <Grid
              container
              spacing={0}
              justify="center"
              style={{paddingTop: (value + 1) * 10}}
            >
              <Grid item xs={12} sm={12} md={6}>
                <Grid
                  item xs={12}
                  className="user-video-container"
                >
                  <video
                    autoPlay
                    id="user-video-recorder"
                    className={`${classes.videoDimDefault} user-video-cover`}
                  />
                </Grid>
                
                <Grid
                  item xs={12}
                  style={{ textAlign: 'center' }}
                >
                  <Tooltip title="Nouvelle conférence">
                    <IconButton
                      id="btn-conference"
                      className={classes.button} aria-label="Joindre un fichier"
                    >
                      <SupervisedUserCircle fontSize="default" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Appel video">
                    <IconButton className={classes.button} aria-label="Joindre un fichier">
                      <Videocam fontSize="default" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Appel audio">
                    <IconButton className={classes.button} aria-label="Joindre un fichier">
                      <PermPhoneMsg fontSize="default" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Change filter">
                    <IconButton
                      onClick={changeFilter}
                      className={classes.button} aria-label="Joindre un fichier">
                      <Subscriptions fontSize="default" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Lien d'invitation">
                    <IconButton className={classes.button} aria-label="Joindre un fichier">
                      <Link fontSize="default" />
                    </IconButton>
                  </Tooltip>
                  
                  <Tooltip title="Arrêter la caméra">
                    <IconButton
                      onClick={handleVidState}
                      className={classes.button} aria-label="Joindre un fichier">
                      {state.hideVideoStrem ?
                        <Visibility fontSize="default" /> : <VisibilityOff fontSize="default" />}
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>
              
              <Grid
                item
                xs={12} sm={12} md={2}
                style={{ paddingTop: 0 }}
                className={classes.padding}
              >
                {friendsMinified?.map((fm) => (
                  <React.Fragment key={fm.name}>
                    {fm.element}
                  </React.Fragment>
                ))}
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>

      <Box className={classes.exampleWrapper}>
        <SpeedDial
          hidden={false}
          icon={<Build />}
          direction={'up'}
          open={state.speedDialOpen}
          onOpen={handleSpeedDialOpen}
          ariaLabel="SpeedDial example"
          className={classes.speedDial}
          onClose={handleSpeedDialClose}
        >
          {actions?.map((action, index) => (
            <SpeedDialAction
              icon={action.icon}
              tooltipTitle={action.name}
              onClick={handleSpeedDialClose}
              key={`${action.name}-${index}`}
              onClickCapture={handleSPAction.bind(this, action.name)}
            />
          ))}
        </SpeedDial>
        
        <canvas
          id="screenshot-canvas"
          style={{ display: 'none' }} 
        />
        
        <SelfieDialog
          Transition={Transition}
          open={state.selfieDialogOpen}
          handleClose={handleSelfieDialogClose}
          screenshotBase64={state.screenshotBase64}
        />
      </Box>
    </StyledBox>
  );
  
}

export default Media