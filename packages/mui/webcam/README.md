# react-mui-webcam

React webcam components built on MUI - **not published yet**.

## Status

The package is a work in progress: the API below is the intended surface and
may still change before the first release.

## Planned API

- `useWebcam`: device enumeration, front/back switch, resolution and frame-rate
  constraints, permission and error states, strict cleanup on unmount.
- `<Webcam />`: mirror, overlays, configurable `aspect-ratio`.
- `<CameraCapture />`: photo capture dialog returning a `Blob`
  (canvas `toBlob`).
- `MediaRecorder` recording (webm, mp4 when supported), timer, size.
- Snapshot gallery, download and `navigator.share`.
- `navigator.mediaDevices` mocks for tests, documented Safari/iOS matrix.

## License

MIT (c) rouftom
