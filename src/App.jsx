import { AetherProvider, useAether } from './context/AetherContext'
import VisionCanvas from './components/VisionCanvas'
import NeuralCore from './components/NeuralCore'
import PatchSandbox from './components/PatchSandbox'
import ControlDeck from './components/ControlDeck'

function Hud() {
  const { streamStatus } = useAether()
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
