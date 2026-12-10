// Sends one JPEG frame per second from whatever stream is currently shown
export function startFrames(getStream, send) {
  const video = document.createElement('video')
  video.muted = true
  const canvas = document.createElement('canvas')
  const timer = setInterval(() => {
    const stream = getStream()
    if (video.srcObject !== (stream || null)) {
      video.srcObject = stream || null
      if (stream) video.play().catch(() => {})
    }
    if (!stream || !video.videoWidth) return
    const scale = Math.min(1, 1280 / video.videoWidth)
    canvas.width = video.videoWidth * scale
    canvas.height = video.videoHeight * scale
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    send(canvas.toDataURL('image/jpeg', 0.6).split(',')[1])
  }, 1000)
  return () => clearInterval(timer)
}
