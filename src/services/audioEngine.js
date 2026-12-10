// Mic: 16 kHz PCM out. Voice: 24 kHz PCM in.
export async function createAudio(onChunk, onSpeaking) {
  const mic = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
  })
  const input = new AudioContext({ sampleRate: 16000 })
  const processor = input.createScriptProcessor(2048, 1, 1)
  processor.onaudioprocess = (e) => {
    const floats = e.inputBuffer.getChannelData(0)
    const pcm = Int16Array.from(floats, (v) => Math.max(-1, Math.min(1, v)) * 32767)
    onChunk(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))))
  }
  input.createMediaStreamSource(mic).connect(processor)
  processor.connect(input.destination)

  const output = new AudioContext({ sampleRate: 24000 })
  const analyser = output.createAnalyser()
  analyser.connect(output.destination)
  const playing = new Set()
  let next = 0

  return {
    analyser,
    play(base64) {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
      const pcm = new Int16Array(bytes.buffer)
      const buffer = output.createBuffer(1, pcm.length, 24000)
      buffer.getChannelData(0).set(Float32Array.from(pcm, (v) => v / 32768))
      const source = output.createBufferSource()
      source.buffer = buffer
      source.connect(analyser)
      next = Math.max(next, output.currentTime)
      source.start(next)
      next += buffer.duration
      playing.add(source)
      onSpeaking(true)
      source.onended = () => {
        playing.delete(source)
        if (!playing.size) onSpeaking(false)
      }
    },
    flush() {
      playing.forEach((s) => { s.onended = null; s.stop() })
      playing.clear()
      next = 0
    },
    setMuted(muted) {
      mic.getAudioTracks().forEach((t) => (t.enabled = !muted))
    },
    close() {
      this.flush()
      processor.disconnect()
      mic.getTracks().forEach((t) => t.stop())
      input.close()
      output.close()
    },
  }
}
