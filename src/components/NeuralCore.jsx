import { useAether } from '../context/AetherContext'

export default function NeuralCore() {
  const { aiSpeakingState } = useAether()
  const color = { idle: '#22D3EE', speaking: '#FF2A5F', interrupted: '#FFFFFF' }[aiSpeakingState]
  return (
    <section className="glass flex flex-col items-center justify-center gap-4">
      <div className="aspect-square w-2/3 rounded-full" style={{ background: color, boxShadow: `0 0 60px ${color}` }} />
      <p className="text-sm text-slate-400">{aiSpeakingState}</p>
    </section>
  )
}
