import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAether } from '../context/AetherContext'

// Simple line diff: shows removed lines first, then the patched code
function diff(before, after) {
  const a = before ? before.split('\n') : []
  const b = after.split('\n')
  return [
    ...a.filter((l) => !b.includes(l)).map((text) => ({ type: '-', text })),
    ...b.map((text) => ({ type: a.length && !a.includes(text) ? '+' : ' ', text })),
  ]
}

const colors = { '+': 'bg-emerald-500/15 text-emerald-300', '-': 'bg-rose-500/15 text-rose-300', ' ': '' }

export default function PatchSandbox() {
  const { originalCode, patchedCode, diff: patchDiff, language } = useAether()
  const [copied, setCopied] = useState('')
  const isHtml = patchedCode?.trim().startsWith('<')

  const copy = async () => {
    // C++ and Verilog arrive wrapped in <pre>: copy only the code
    const text = (language === 'cpp' || language === 'verilog') && patchedCode.startsWith('<pre')
      ? new DOMParser().parseFromString(patchedCode, 'text/html').body.textContent
      : patchedCode
    await navigator.clipboard.writeText(text)
    setCopied(patchedCode)
  }

  return (
    <motion.section
      key={patchedCode}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="glass grid min-h-0 min-w-0 grid-rows-2 overflow-hidden"
    >
      {isHtml ? (
        <iframe title="Patch preview" sandbox="allow-scripts" srcDoc={patchedCode} className="h-full w-full bg-white" />
      ) : (
        <p className="self-center text-center text-slate-400">
          {patchedCode ? 'No preview for this language' : 'The fixed preview appears here'}
        </p>
      )}
      <div className="flex min-h-0 flex-col border-t border-white/10">
        <button onClick={copy} disabled={!patchedCode} className="glass m-2 self-end px-3 py-1 text-xs disabled:opacity-40">
          {patchedCode && copied === patchedCode ? 'Copied' : 'Copy patch'}
        </button>
        <pre className="min-h-0 flex-1 overflow-auto px-3 pb-3 text-xs">
          {patchedCode
            ? (patchDiff
                ? patchDiff.split('\n').map((l) => ({ type: l[0] in colors ? l[0] : ' ', text: l.slice(2) }))
                : diff(originalCode, patchedCode)
              ).map((l, i) => (
                <div key={i} className={colors[l.type]}>{l.type} {l.text}</div>
              ))
            : 'No patch yet'}
        </pre>
      </div>
    </motion.section>
  )
}
