import { useEffect, useRef } from 'react'
import { useAether } from '../context/AetherContext'

export default function VisionCanvas() {
  const { stream, reticle } = useAether()
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    videoRef.current.srcObject = stream || null
  }, [stream])

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current

    const draw = () => {
      const W = (canvas.width = canvas.clientWidth)
      const H = (canvas.height = canvas.clientHeight)
      if (!reticle) return

      // Area the picture really covers (skips the black bars)
      const vw = (stream && video.videoWidth) || W
      const vh = (stream && video.videoHeight) || H
      const scale = Math.min(W / vw, H / vh)
      const left = (W - vw * scale) / 2
      const top = (H - vh * scale) / 2

      const x = left + reticle.x * vw * scale
      const y = top + reticle.y * vh * scale
      const w = reticle.w * vw * scale
      const h = reticle.h * vh * scale
      const c = Math.min(24, w / 3, h / 3)

      const g = canvas.getContext('2d')
      g.strokeStyle = g.shadowColor = '#FF2A5F'
      g.lineWidth = 3
      g.shadowBlur = 12
      g.beginPath()
      for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
        g.moveTo(px + dx * c, py)
        g.lineTo(px, py)
        g.lineTo(px, py + dy * c)
      }
      g.stroke()
      g.fillStyle = '#FF2A5F'
      g.font = '600 14px system-ui'
      g.fillText(reticle.label || '', x, Math.max(14, y - 8))
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    video.addEventListener('resize', draw)
    return () => {
      observer.disconnect()
      video.removeEventListener('resize', draw)
    }
  }, [reticle, stream])

  return (
    <section className="glass relative min-h-0 min-w-0 overflow-hidden">
      <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-contain" />
      {!stream && (
        <p className="absolute inset-0 flex items-center justify-center text-slate-400">
          Share your screen or webcam to begin
        </p>
      )}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
    </section>
  )
}
