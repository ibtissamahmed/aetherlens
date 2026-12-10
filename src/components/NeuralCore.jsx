import { useEffect, useRef } from 'react'
import { useAether } from '../context/AetherContext'

const colors = { idle: '#22D3EE', speaking: '#FF2A5F', interrupted: '#FFFFFF' }

export default function NeuralCore() {
  const { aiSpeakingState, analyser } = useAether()
  const orbRef = useRef(null)
  const color = colors[aiSpeakingState]

  useEffect(() => {
    const data = analyser && new Uint8Array(analyser.fftSize)
    let frame
    const tick = (time) => {
      let level = 0
      if (analyser) {
        analyser.getByteTimeDomainData(data)
        const sum = data.reduce((s, v) => s + ((v - 128) / 128) ** 2, 0)
        level = Math.min(1, Math.sqrt(sum / data.length) * 4)
      } else if (aiSpeakingState === 'speaking') {
        // No real audio yet: fake a voice pulse
        level = Math.abs(Math.sin(time / 130) * Math.sin(time / 370))
      }
      const breathe = Math.sin(time / 900) * 0.03
      orbRef.current.style.transform = `scale(${1 + breathe + level * 0.3})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [analyser, aiSpeakingState])

  return (
    <section className="glass flex min-w-0 flex-col items-center justify-center gap-10">
      <div
        ref={orbRef}
        className="aspect-square w-2/3 rounded-full transition-colors duration-150"
        style={{ background: color, boxShadow: `0 0 60px ${color}` }}
      />
      <p className="text-sm text-slate-400">{aiSpeakingState}</p>
    </section>
  )
}
