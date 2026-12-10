import { GoogleGenAI } from '@google/genai'
import { createAudio } from './audioEngine'
import { startFrames } from './mediaCapture'

const str = { type: 'STRING' }
const num = { type: 'NUMBER' }
const renderFix = {
  name: 'render_spatial_fix',
  description: 'Mark a bug on screen and show the fixed code. x, y, w, h are fractions (0 to 1) of the video frame.',
  parameters: {
    type: 'OBJECT',
    properties: { x: num, y: num, w: num, h: num, label: str, language: str, originalCode: str, patchedCode: str },
    required: ['x', 'y', 'w', 'h', 'label', 'language', 'patchedCode'],
  },
}

export async function startLive({ update, getStream }) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) throw new Error('API key missing in .env.local')

  let session = null
  let stopFrames = () => {}
  let closed = false

  const audio = await createAudio(
    (data) => !closed && session?.sendRealtimeInput({ audio: { data, mimeType: 'audio/pcm;rate=16000' } }),
    (speaking) => update({ aiSpeakingState: speaking ? 'speaking' : 'idle' }),
  )

  const cleanup = (error = '') => {
    if (closed) return
    closed = true
    stopFrames()
    audio.close()
    update({ streamStatus: 'disconnected', aiSpeakingState: 'idle', analyser: null, error })
  }

  const onmessage = (m) => {
    if (closed) return
    if (m.serverContent?.interrupted) {
      audio.flush()
      update({ aiSpeakingState: 'interrupted' })
      setTimeout(() => update({ aiSpeakingState: 'idle' }), 600)
    }
    for (const part of m.serverContent?.modelTurn?.parts || []) {
      if (part.inlineData?.data) audio.play(part.inlineData.data)
    }
    for (const call of m.toolCall?.functionCalls || []) {
      const { x, y, w, h, label, language, originalCode = '', patchedCode } = call.args
      update({ reticle: { x, y, w, h, label }, language, originalCode, patchedCode, diff: '' })
      session?.sendToolResponse({
        functionResponses: [{ id: call.id, name: call.name, response: { result: 'shown' }, scheduling: 'SILENT' }],
      })
    }
  }

  update({ streamStatus: 'connecting', error: '' })
  try {
    session = await new GoogleGenAI({ apiKey }).live.connect({
      model: 'gemini-4-live',
      config: {
        responseModalities: ['AUDIO'],
        systemInstruction:
          'You watch a screen or webcam. Stay silent while there is no error. When you see a bug, call render_spatial_fix and say one sentence under 12 words. For HTML or CSS, patchedCode must be a complete HTML snippet. If the user asks for a change, call render_spatial_fix again.',
        tools: [{ functionDeclarations: [renderFix] }],
        proactivity: { proactiveAudio: true, proactiveVideo: true },
        contextWindowCompression: { slidingWindow: {} },
      },
      callbacks: {
        onmessage,
        onerror: (e) => cleanup(e.message || 'Connection error'),
        onclose: (e) => cleanup(e.reason || ''),
      },
    })
  } catch (e) {
    cleanup(e.message)
    throw e
  }

  if (!closed) {
    update({ streamStatus: 'watching', analyser: audio.analyser })
    stopFrames = startFrames(getStream, (data) => session.sendRealtimeInput({ video: { data, mimeType: 'image/jpeg' } }))
  }

  return {
    setMuted: audio.setMuted,
    close() {
      cleanup()
      session.close()
    },
  }
}
