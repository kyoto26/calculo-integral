import Escena3D from './components/Escena3D.jsx'
import LaboratorioRiemann from './components/LaboratorioRiemann.jsx'
import DesarrolloAnalitico from './components/DesarrolloAnalitico.jsx'
import { R_PICO, S_EXACTA, fmt } from './lib/modelo.js'

const SECCIONES = [
  { id: 'escena', titulo: 'Escena 3D' },
  { id: 'riemann', titulo: 'Laboratorio de Riemann' },
  { id: 'analitico', titulo: 'Desarrollo analítico' },
]

export default function App() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <header className="border-b border-slate-800 py-8">
        <p className="text-xs uppercase tracking-[0.2em] text-orange-400">Cálculo Integral · UTP</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Análisis del rendimiento y la carga de un servidor web
        </h1>
        <p className="mt-3 max-w-3xl text-slate-400">
          Tasa de solicitudes simulada <span className="font-mono text-sky-400">R(t) = 100 + 5t·e^(−t/20)</span>{' '}
          en 0 ≤ t ≤ 60 min. Pico de {fmt(R_PICO)} sol/min en t = 20 y una carga total de{' '}
          <span className="text-orange-400">{fmt(S_EXACTA)}</span> solicitudes.
        </p>
        <nav className="mt-5 flex flex-wrap gap-2">
          {SECCIONES.map((s) => (
            <a key={s.id} href={`#${s.id}`}
              className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300 hover:border-orange-500 hover:text-orange-400">
              {s.titulo}
            </a>
          ))}
        </nav>
      </header>

      <Seccion id="escena" titulo="Carga acumulada en 3D">
        <Escena3D />
      </Seccion>
      <Seccion id="riemann" titulo="Laboratorio de sumas de Riemann">
        <LaboratorioRiemann />
      </Seccion>
      <Seccion id="analitico" titulo="Desarrollo analítico">
        <DesarrolloAnalitico />
      </Seccion>
    </div>
  )
}

function Seccion({ id, titulo, children }) {
  return (
    <section id={id} className="scroll-mt-6 pt-10">
      <h2 className="mb-4 text-xl font-semibold">{titulo}</h2>
      {children}
    </section>
  )
}
