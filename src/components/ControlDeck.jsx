import { Monitor, Camera, Square, FlaskConical } from 'lucide-react'
import { useAether } from '../context/AetherContext'

export default function ControlDeck() {
  const { stream, update } = useAether()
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
    <footer className="flex justify-center gap-3">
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
