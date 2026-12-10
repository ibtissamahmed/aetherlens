import { useEffect, useRef, useState } from 'react'
import { Plug, Mic, MicOff, Monitor, Camera, Square, FlaskConical } from 'lucide-react'
import { useAether } from '../context/AetherContext'
import { startLive } from '../services/geminiLive'

export default function ControlDeck() {
  const { stream, streamStatus, error, update } = useAether()
  const live = useRef(null)
  const streamRef = useRef(stream)
  const [muted, setMuted] = useState(false)
  useEffect(() => { streamRef.current = stream }, [stream])

  const toggleLive = async () => {
    if (streamStatus === 'watching' && live.current) {
      live.current.close()
      live.current = null
      return
    }
    try {
      live.current?.close()
      setMuted(false)
      live.current = await startLive({ update, getStream: () => streamRef.current })
    } catch (err) {
      update({ streamStatus: 'disconnected', error: err.message })
    }
  }
  const stop = (s) => s?.getTracks().forEach((t) => t.stop())

  const start = async (source) => {
    try {
      const next = source === 'screen'
        ? await navigator.mediaDevices.getDisplayMedia({ video: true })
        : await navigator.mediaDevices.getUserMedia({ video: true })
      stop(stream)
      // Browser's own "Stop sharing" button
      next.getVideoTracks()[0].onended = () => update({ stream: null, reticle: null })
      update({ stream: next, reticle: null })
    } catch (err) {
      console.warn('Capture failed or was cancelled:', err)
    }
  }

  const test = () =>
    update({
      streamStatus: 'watching',
      diff: '',
      language: 'html',
      aiSpeakingState: 'speaking',
      reticle: { x: 0.3, y: 0.4, w: 0.4, h: 0.2, label: 'Button overlaps total' },
      originalCode: '<p>Total: $40</p>\n<button style="margin-top:-30px">Pay Now</button>',
      patchedCode: '<p>Total: $40</p>\n<button style="margin-top:12px">Pay Now</button>',
    })

  const btn = 'glass flex items-center gap-2 px-4 py-2 text-sm hover:bg-white/10'
  return (
    <footer className="flex flex-wrap items-center justify-center gap-3">
      {error && <p className="w-full text-center text-sm text-rose-400">{error}</p>}
      <button className={btn} onClick={toggleLive} disabled={streamStatus === 'connecting'}>
        <Plug size={16} />{streamStatus === 'watching' ? 'Disconnect' : 'Connect AI'}
      </button>
      {streamStatus === 'watching' && (
        <button className={btn} onClick={() => { live.current?.setMuted(!muted); setMuted(!muted) }}>
          {muted ? <MicOff size={16} /> : <Mic size={16} />}{muted ? 'Unmute' : 'Mute'}
        </button>
      )}
      <button className={btn} onClick={() => start('screen')}><Monitor size={16} />Share screen</button>
      <button className={btn} onClick={() => start('webcam')}><Camera size={16} />Webcam</button>
      {stream && (
        <button className={btn} onClick={() => { stop(stream); update({ stream: null, reticle: null }) }}>
          <Square size={16} />Stop
        </button>
      )}
      <button className={btn} onClick={test}><FlaskConical size={16} />Test mock data</button>
    </footer>
  )
}
