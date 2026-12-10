import { useEffect, useRef } from 'react'
import { mockPayloads } from './demos/mockPayloads'
import { AetherProvider, useAether } from './context/AetherContext'
import VisionCanvas from './components/VisionCanvas'
import NeuralCore from './components/NeuralCore'
import PatchSandbox from './components/PatchSandbox'
import ControlDeck from './components/ControlDeck'

function Hud() {
  const { streamStatus, update } = useAether()
  const timers = useRef([])

  // Alt+1/2/3: silent stage fail-safe, Alt+4: barge-in (mobile layout)
  useEffect(() => {
    const onKey = (e) => {
      const key = { Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 'mobile' }[e.code]
      if (!e.altKey || !mockPayloads[key]) return
      e.preventDefault()
      timers.current.forEach(clearTimeout)
      const bargeIn = key === 'mobile'
      update({ originalCode: '', ...mockPayloads[key], streamStatus: 'watching', aiSpeakingState: bargeIn ? 'interrupted' : 'speaking' })
      timers.current = [
        setTimeout(() => update({ aiSpeakingState: 'speaking' }), 700),
        setTimeout(() => update({ aiSpeakingState: 'idle' }), 4000),
      ]
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [update])
  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <header className="flex items-center justify-between px-1">
        <h1 className="text-xl font-semibold">AetherLens</h1>
        <span className="glass px-3 py-1 text-sm">WS: {streamStatus.toUpperCase()}</span>
      </header>
      <main className="grid min-h-0 flex-1 grid-cols-[42fr_16fr_42fr] gap-3">
        <VisionCanvas />
        <NeuralCore />
        <PatchSandbox />
      </main>
      <ControlDeck />
    </div>
  )
}

export default function App() {
  return (
    <AetherProvider>
      <Hud />
    </AetherProvider>
  )
}
