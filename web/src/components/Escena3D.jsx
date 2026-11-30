import { useEffect, useRef, useState } from 'react'
import { crearEscena } from '../lib/escena3d.js'
import { R, S, T_MAX, fmt } from '../lib/modelo.js'

const MIN_POR_SEGUNDO = 5 // la animación recorre 60 min en 12 s

export default function Escena3D() {
  const contenedorRef = useRef(null)
  const escenaRef = useRef(null)
  const [t, setT] = useState(20)
  const [reproduciendo, setReproduciendo] = useState(false)

  useEffect(() => {
    escenaRef.current = crearEscena(contenedorRef.current)
    return () => escenaRef.current.dispose()
  }, [])

  useEffect(() => {
    escenaRef.current?.setT(t)
  }, [t])

  useEffect(() => {
    if (!reproduciendo) return
    let id
    let anterior = performance.now()
    const paso = (ahora) => {
      const dt = (ahora - anterior) / 1000
      anterior = ahora
      setT((prev) => {
        const sig = prev + dt * MIN_POR_SEGUNDO
        if (sig >= T_MAX) {
          setReproduciendo(false)
          return T_MAX
        }
        return sig
      })
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [reproduciendo])

  const alternar = () => {
    if (!reproduciendo && t >= T_MAX) setT(0)
    setReproduciendo((r) => !r)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <div
        ref={contenedorRef}
        className="escena-3d relative h-[420px] overflow-hidden rounded-xl border border-slate-800 sm:h-[520px]"
      />
      <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <Lectura etiqueta="t" valor={fmt(t)} unidad="min" color="text-slate-100" />
        <Lectura etiqueta="R(t)" valor={fmt(R(t))} unidad="sol/min" color="text-sky-400" />
        <Lectura etiqueta="S(t)" valor={fmt(S(t))} unidad="solicitudes" color="text-orange-400" />

        <label className="mt-2 text-sm text-slate-400">
          Tiempo t
          <input
            type="range"
            min={0}
            max={T_MAX}
            step={0.1}
            value={t}
            onChange={(e) => {
              setReproduciendo(false)
              setT(Number(e.target.value))
            }}
            className="mt-2 w-full accent-orange-500"
          />
        </label>
        <button
          onClick={alternar}
          className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-orange-400"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            {reproduciendo ? (
              <path d="M4 2.5h2.5v11H4zM9.5 2.5H12v11H9.5z" />
            ) : (
              <path d="M4.5 2.3v11.4a.5.5 0 0 0 .76.43l9.1-5.7a.5.5 0 0 0 0-.86l-9.1-5.7a.5.5 0 0 0-.76.43z" />
            )}
          </svg>
          {reproduciendo ? 'Pausa' : 'Play'}
        </button>
        <p className="text-xs leading-relaxed text-slate-500">
          Curva azul: tasa R(t). Volumen naranja: solicitudes acumuladas S(t) = ∫₀ᵗ R(τ) dτ.
          Arrastra para rotar, rueda para acercar. Usa “Enter VR” si tu dispositivo soporta WebXR.
        </p>
      </div>
    </div>
  )
}

function Lectura({ etiqueta, valor, unidad, color }) {
  return (
    <div>
      <div className="font-mono text-sm text-slate-500">{etiqueta}</div>
      <div className={`font-mono text-2xl tabular-nums ${color}`}>
        {valor} <span className="text-sm text-slate-500">{unidad}</span>
      </div>
    </div>
  )
}
