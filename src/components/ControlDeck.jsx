import { Monitor, Camera, FlaskConical } from 'lucide-react'
import { useAether } from '../context/AetherContext'

export default function ControlDeck() {
  const { update } = useAether()
  const test = () =>
    update({
      streamStatus: 'watching',
      aiSpeakingState: 'speaking',
      patchedCode: '<button style="margin:40px;padding:12px 24px">Pay Now</button>',
    })
  const btn = 'glass flex items-center gap-2 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-40'
  return (
    <footer className="flex justify-center gap-3">
      <button className={btn} disabled><Monitor size={16} />Share screen</button>
      <button className={btn} disabled><Camera size={16} />Webcam</button>
      <button className={btn} onClick={test}><FlaskConical size={16} />Test mock data</button>
    </footer>
  )
}
