import { createContext, useContext, useState } from 'react'

const AetherContext = createContext(null)

const initialState = {
  streamStatus: 'disconnected', // 'disconnected' | 'connecting' | 'watching'
  aiSpeakingState: 'idle',      // 'idle' | 'speaking' | 'interrupted'
  reticle: null,                // { x, y, w, h, label }, all 0-1 except label
  originalCode: '',
  patchedCode: '',
}

export function AetherProvider({ children }) {
  const [state, setState] = useState(initialState)
  const update = (patch) => setState((s) => ({ ...s, ...patch }))
  return <AetherContext.Provider value={{ ...state, update }}>{children}</AetherContext.Provider>
}

export const useAether = () => useContext(AetherContext)
