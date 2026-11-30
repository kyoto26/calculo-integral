import { useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

const VIDEO = `${import.meta.env.BASE_URL}videos/SumasRiemannServidor.mp4`

const PASOS = [
  {
    titulo: 'Modelo de la tasa de solicitudes',
    tex: String.raw`R(t) = 100 + 5\,t\,e^{-t/20}, \qquad 0 \le t \le 60 \ \text{min}`,
  },
  {
    titulo: 'Máximo de la carga',
    tex: String.raw`\begin{aligned}
      R'(t) &= 5\,e^{-t/20}\left(1 - \frac{t}{20}\right) = 0 \;\Longrightarrow\; t = 20 \\
      R(20) &= 100 + 100\,e^{-1} \approx 136.79\ \tfrac{\text{sol}}{\text{min}}
    \end{aligned}`,
  },
  {
    titulo: 'Integración por partes',
    nota: String.raw`u = \tau,\ dv = e^{-\tau/20}\,d\tau \;\Rightarrow\; du = d\tau,\ v = -20\,e^{-\tau/20}`,
    tex: String.raw`\begin{aligned}
      \int 5\tau\,e^{-\tau/20}\,d\tau &= 5\left(-20\tau\,e^{-\tau/20} - 400\,e^{-\tau/20}\right) + C \\
        &= -100(\tau + 20)\,e^{-\tau/20} + C
    \end{aligned}`,
  },
  {
    titulo: 'Solicitudes acumuladas',
    tex: String.raw`\begin{aligned}
      S(t) &= \int_0^t R(\tau)\,d\tau \\
        &= 100\,t + 2000 - 100\,(t + 20)\,e^{-t/20}
    \end{aligned}`,
  },
  {
    titulo: 'Integral exacta en [0, 60]',
    tex: String.raw`\begin{aligned}
      S(60) &= 6000 + 2000 - 8000\,e^{-3} \\
        &= 8000\left(1 - e^{-3}\right) \\
        &\approx 7601.70\ \text{solicitudes}
    \end{aligned}`,
  },
  {
    titulo: 'Sumas de Riemann',
    tex: String.raw`\begin{aligned}
      \Delta t &= \frac{60}{n}, \qquad t_i = i\,\Delta t \\
      L_n &= \sum_{i=0}^{n-1} R(t_i)\,\Delta t, \qquad
      R_n = \sum_{i=1}^{n} R(t_i)\,\Delta t \\
      M_n &= \sum_{i=0}^{n-1} R\!\left(t_i + \tfrac{\Delta t}{2}\right)\Delta t
      \;\xrightarrow[n\to\infty]{}\; S(60)
    \end{aligned}`,
  },
]

function Ecuacion({ tex, enLinea = false }) {
  const html = katex.renderToString(tex, { displayMode: !enLinea, throwOnError: false })
  return (
    <div className={enLinea ? 'mt-2 text-sm text-slate-400' : 'overflow-x-auto'}
      dangerouslySetInnerHTML={{ __html: html }} />
  )
}

export default function DesarrolloAnalitico() {
  const [videoDisponible, setVideoDisponible] = useState(true)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ol className="flex min-w-0 flex-col gap-4">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="text-sm font-semibold text-slate-300">
              <span className="mr-2 font-mono text-orange-400">{i + 1}.</span>
              {p.titulo}
            </h3>
            {p.nota && <Ecuacion tex={p.nota} enLinea />}
            <Ecuacion tex={p.tex} />
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-3 self-start lg:sticky lg:top-6">
        <h3 className="text-sm font-semibold text-slate-300">Animación en Manim</h3>
        {videoDisponible ? (
          <video controls preload="metadata" src={VIDEO} onError={() => setVideoDisponible(false)}
            className="aspect-video w-full rounded-xl border border-slate-800 bg-black" />
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
            <p>Video aún no disponible.</p>
            <code className="rounded bg-slate-950 px-2 py-1 text-xs text-slate-300">
              manim -qh math-engine/escenas_manim.py SumasRiemannServidor
            </code>
            <p className="text-xs">
              Copia el <code>.mp4</code> resultante a <code>web/public/videos/SumasRiemannServidor.mp4</code>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
