# Análisis del rendimiento y la carga de un servidor web

Proyecto de **Cálculo Integral – Universidad Tecnológica de Pereira (UTP)**.
Modela la tasa de solicitudes que recibe un servidor web (datos simulados) y
calcula la carga acumulada mediante la integral definida y sumas de Riemann.

## Modelo matemático (NO modificar las fórmulas)

| Concepto | Expresión |
|---|---|
| Dominio | `0 <= t <= 60` minutos (datos simulados) |
| Tasa de solicitudes | `R(t) = 100 + 5 * t * exp(-t / 20)` [solicitudes/min] |
| Máximo | `t = 20 min` → `R(20) = 100 + 100 * exp(-1) ≈ 136.79` sol/min |
| Acumulado | `S(t) = 100 * t + 2000 - 100 * (t + 20) * exp(-t / 20)` [solicitudes] |
| Integral exacta en [0, 60] | `S(60) = 8000 * (1 - exp(-3)) ≈ 7601.70` solicitudes |
| Sumas de Riemann de referencia | `n = 6, 12, 30, 60, 120` (izquierda, derecha y punto medio) |

Notas:
- `S(t) = ∫₀ᵗ R(τ) dτ`, con `S(0) = 0`. Se obtiene por integración por partes
  (`u = τ`, `dv = e^{-τ/20} dτ`).
- `R'(t) = 5 · e^{-t/20} · (1 - t/20)` → único punto crítico en `t = 20` (máximo).
- Cualquier cambio en código debe mantener estas fórmulas y constantes idénticas
  en Python (`math-engine/`) y JavaScript (`web/src/lib/modelo.js`).

## Estructura

- `math-engine/verificacion.py` — verificación numérica/simbólica (NumPy, SymPy, SciPy):
  integral exacta, valores cada 10 min y tabla de sumas de Riemann.
- `math-engine/escenas_manim.py` — escena Manim Community `SumasRiemannServidor`.
- `web/` — Vite + React + Tailwind CSS (tema oscuro), desplegable en GitHub Pages
  (`base: './'` en `vite.config.js`).
  - `src/lib/modelo.js` — única fuente de las fórmulas en el frontend.
  - `src/components/Escena3D.jsx` — Three.js + WebXR: curva R(t), volumen naranja S(t),
    slider de t, Play/Pause y lecturas en tiempo real.
  - `src/components/LaboratorioRiemann.jsx` — laboratorio 2D de sumas de Riemann.
  - `src/components/DesarrolloAnalitico.jsx` — desarrollo en KaTeX + reproductor del video.
  - `public/videos/` — aquí va el `.mp4` renderizado por Manim (`SumasRiemannServidor.mp4`).

## Comandos

```bash
# Verificación matemática
pip install numpy sympy scipy
python math-engine/verificacion.py

# Video Manim (copiar el resultado a web/public/videos/)
pip install manim
manim -qh math-engine/escenas_manim.py SumasRiemannServidor
cp media/videos/escenas_manim/1080p60/SumasRiemannServidor.mp4 web/public/videos/

# Web
cd web && npm install && npm run dev     # desarrollo
cd web && npm run build                  # genera web/dist para GitHub Pages
```

## Convenciones

- Idioma: español en la interfaz, comentarios y nombres de dominio.
- Unidades: t en minutos, R en solicitudes/min, S en solicitudes.
- Valores mostrados con 2 decimales.
