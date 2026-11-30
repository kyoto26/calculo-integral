import { useMemo, useState } from 'react'
import {
  METODOS,
  N_REFERENCIA,
  R,
  S_EXACTA,
  T_MAX,
  fmt,
  rectangulosRiemann,
  sumaRiemann,
} from '../lib/modelo.js'

const ANCHO = 800
const ALTO = 380
const M = { izq: 50, der: 20, arr: 20, aba: 40 }
const Y_MAX = 150

const px = (t) => M.izq + (t / T_MAX) * (ANCHO - M.izq - M.der)
const py = (r) => ALTO - M.aba - (r / Y_MAX) * (ALTO - M.arr - M.aba)

const RUTA_CURVA = Array.from({ length: 241 }, (_, i) => {
  const t = (T_MAX * i) / 240
  return `${i ? 'L' : 'M'}${px(t).toFixed(2)},${py(R(t)).toFixed(2)}`
}).join(' ')

export default function LaboratorioRiemann() {
  const [metodo, setMetodo] = useState('puntoMedio')
  const [n, setN] = useState(6)

  const rects = useMemo(() => rectangulosRiemann(n, metodo), [n, metodo])
  const suma = useMemo(() => sumaRiemann(n, metodo), [n, metodo])
  const error = suma - S_EXACTA

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="h-auto w-full" role="img"
          aria-label={`Suma de Riemann ${METODOS[metodo].nombre} con n = ${n}`}>
          {[0, 25, 50, 75, 100, 125, 150].map((r) => (
            <g key={r}>
              <line x1={M.izq} x2={ANCHO - M.der} y1={py(r)} y2={py(r)} stroke="#1e293b" />
              <text x={M.izq - 8} y={py(r)} textAnchor="end" dominantBaseline="middle"
                className="fill-slate-500 text-[12px]">{r}</text>
            </g>
          ))}
          {[0, 10, 20, 30, 40, 50, 60].map((t) => (
            <text key={t} x={px(t)} y={ALTO - M.aba + 18} textAnchor="middle"
              className="fill-slate-500 text-[12px]">{t}</text>
          ))}
          <text x={ANCHO - M.der} y={ALTO - 6} textAnchor="end" className="fill-slate-400 text-[12px]">
            t (min)
          </text>

          {rects.map((r, i) => (
            <rect key={i} x={px(r.x0)} y={py(r.altura)} width={px(r.x1) - px(r.x0)}
              height={py(0) - py(r.altura)} fill="#f97316" fillOpacity={0.55}
              stroke={n <= 60 ? '#fdba74' : 'none'} strokeWidth={0.6} />
          ))}
          <path d={RUTA_CURVA} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
          {n <= 60 && rects.map((r, i) => (
            <circle key={i} cx={px(r.xMuestra)} cy={py(r.altura)} r={2.5} fill="#f8fafc" />
          ))}
          <line x1={M.izq} x2={ANCHO - M.der} y1={py(0)} y2={py(0)} stroke="#64748b" />
        </svg>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <fieldset>
          <legend className="mb-2 text-sm text-slate-400">Método</legend>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950 p-1">
            {Object.entries(METODOS).map(([clave, { nombre }]) => (
              <button key={clave} onClick={() => setMetodo(clave)}
                className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                  metodo === clave ? 'bg-orange-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                }`}>
                {nombre}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="text-sm text-slate-400">
          Subintervalos n = <span className="font-mono text-slate-100">{n}</span>
          <input type="range" min={1} max={120} value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="mt-2 w-full accent-orange-500" />
        </label>
        <div className="flex flex-wrap gap-1">
          {N_REFERENCIA.map((v) => (
            <button key={v} onClick={() => setN(v)}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition ${
                n === v ? 'border-orange-500 text-orange-400' : 'border-slate-700 text-slate-400 hover:border-slate-500'
              }`}>
              {v}
            </button>
          ))}
        </div>

        <dl className="grid gap-2 font-mono text-sm">
          <Fila k="Δt" v={`${fmt(T_MAX / n, 3)} min`} />
          <Fila k="Suma" v={fmt(suma)} clase="text-orange-400" />
          <Fila k="Exacta S(60)" v={fmt(S_EXACTA)} clase="text-sky-400" />
          <Fila k="Error" v={`${error >= 0 ? '+' : ''}${fmt(error)}`} />
          <Fila k="Error relativo" v={`${fmt((Math.abs(error) / S_EXACTA) * 100, 3)} %`} />
        </dl>
      </div>
    </div>
  )
}

function Fila({ k, v, clase = 'text-slate-100' }) {
  return (
    <div className="flex justify-between gap-2 border-b border-slate-800 pb-1">
      <dt className="text-slate-500">{k}</dt>
      <dd className={`tabular-nums ${clase}`}>{v}</dd>
    </div>
  )
}
