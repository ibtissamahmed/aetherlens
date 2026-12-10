import { useAether } from '../context/AetherContext'

export default function PatchSandbox() {
  const { patchedCode } = useAether()
  return (
    <section className="glass grid min-h-0 grid-rows-2 overflow-hidden">
      {patchedCode ? (
        <iframe title="Patch preview" sandbox="allow-scripts" srcDoc={patchedCode} className="h-full w-full bg-white" />
      ) : (
        <p className="self-center text-center text-slate-400">The fixed preview appears here</p>
      )}
      <pre className="min-h-0 overflow-auto border-t border-white/10 p-3 text-xs">{patchedCode || 'No patch yet'}</pre>
    </section>
  )
}
