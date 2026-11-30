// Modelo matemático del servidor web (ver CLAUDE.md). No modificar las fórmulas.

export const T_MIN = 0
export const T_MAX = 60
export const T_PICO = 20
export const N_REFERENCIA = [6, 12, 30, 60, 120]

/** Tasa de solicitudes [solicitudes/min] */
export const R = (t) => 100 + 5 * t * Math.exp(-t / 20)

/** Solicitudes acumuladas S(t) = ∫₀ᵗ R(τ) dτ [solicitudes] */
export const S = (t) => 100 * t + 2000 - 100 * (t + 20) * Math.exp(-t / 20)

export const R_PICO = 100 + 100 * Math.exp(-1) // ≈ 136.79
export const S_EXACTA = 8000 * (1 - Math.exp(-3)) // ≈ 7601.70

export const METODOS = {
  izquierda: { nombre: 'Izquierda', offset: 0 },
  derecha: { nombre: 'Derecha', offset: 1 },
  puntoMedio: { nombre: 'Punto medio', offset: 0.5 },
}

/** Rectángulos de Riemann en [a, b] con n subintervalos. */
export function rectangulosRiemann(n, metodo, a = T_MIN, b = T_MAX) {
  const dx = (b - a) / n
  const { offset } = METODOS[metodo]
  return Array.from({ length: n }, (_, i) => {
    const x0 = a + i * dx
    const xMuestra = x0 + offset * dx
    return { x0, x1: x0 + dx, xMuestra, altura: R(xMuestra) }
  })
}

export function sumaRiemann(n, metodo, a = T_MIN, b = T_MAX) {
  const dx = (b - a) / n
  return rectangulosRiemann(n, metodo, a, b).reduce((acc, r) => acc + r.altura * dx, 0)
}

export const fmt = (x, d = 2) =>
  x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d })
