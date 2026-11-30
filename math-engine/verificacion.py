"""
Verificación del modelo: rendimiento y carga de un servidor web.
Cálculo Integral - UTP

    R(t) = 100 + 5 t e^{-t/20}                      [solicitudes/min]
    S(t) = 100 t + 2000 - 100 (t + 20) e^{-t/20}    [solicitudes]
    S(60) = 8000 (1 - e^{-3}) ≈ 7601.70

Uso:  python math-engine/verificacion.py
"""

import numpy as np
import sympy as sp
from scipy import integrate

T0, T1 = 0.0, 60.0
N_REFERENCIA = [6, 12, 30, 60, 120]


def R(t):
    return 100 + 5 * t * np.exp(-t / 20)


def S(t):
    return 100 * t + 2000 - 100 * (t + 20) * np.exp(-t / 20)


def suma_riemann(f, a, b, n, metodo):
    dx = (b - a) / n
    i = np.arange(n)
    if metodo == "izquierda":
        x = a + i * dx
    elif metodo == "derecha":
        x = a + (i + 1) * dx
    elif metodo == "punto_medio":
        x = a + (i + 0.5) * dx
    else:
        raise ValueError(f"Método desconocido: {metodo}")
    return float(np.sum(f(x)) * dx)


def verificacion_simbolica():
    t, tau = sp.symbols("t tau", nonnegative=True)
    R_sym = 100 + 5 * tau * sp.exp(-tau / 20)

    S_sym = sp.integrate(R_sym, (tau, 0, t))
    S_modelo = 100 * t + 2000 - 100 * (t + 20) * sp.exp(-t / 20)
    assert sp.simplify(S_sym - S_modelo) == 0, "S(t) no coincide con la integral de R(t)"

    dR = sp.diff(R_sym.subs(tau, t), t)
    criticos = sp.solve(sp.Eq(dR, 0), t)
    assert criticos == [20], f"Punto crítico inesperado: {criticos}"
    segunda = sp.diff(dR, t).subs(t, 20)
    assert segunda < 0, "t = 20 no es un máximo"

    S60 = sp.simplify(S_modelo.subs(t, 60))
    assert sp.simplify(S60 - 8000 * (1 - sp.exp(-3))) == 0

    print("=== Verificación simbólica (SymPy) ===")
    print(f"S(t)   = {sp.simplify(S_sym)}")
    print(f"R'(t)  = {sp.factor(dR)}")
    print(f"Punto crítico: t = {criticos[0]} min  (R''(20) = {sp.N(segunda, 6)} < 0 → máximo)")
    print(f"R(20)  = {sp.simplify(R_sym.subs(tau, 20))} ≈ {sp.N(R_sym.subs(tau, 20), 8)} sol/min")
    print(f"S(60)  = {S60} ≈ {sp.N(S60, 8)} solicitudes")
    print()
    return float(S60)


def verificacion_numerica(exacta):
    quad, err = integrate.quad(R, T0, T1)
    print("=== Verificación numérica (SciPy quad) ===")
    print(f"∫₀⁶⁰ R(t) dt = {quad:.6f}  (error estimado {err:.1e})")
    print(f"Diferencia con S(60) exacta: {abs(quad - exacta):.2e}")
    assert abs(quad - exacta) < 1e-6
    assert abs(R(20.0) - 136.79) < 0.005
    assert abs(exacta - 7601.70) < 0.005
    print()


def tabla_cada_10_min():
    print("=== Valores cada 10 minutos ===")
    print(f"{'t (min)':>8} | {'R(t) sol/min':>13} | {'S(t) solicitudes':>17}")
    print("-" * 44)
    for t in np.arange(0, 61, 10, dtype=float):
        print(f"{t:8.0f} | {R(t):13.2f} | {S(t):17.2f}")
    print()


def tabla_riemann(exacta):
    print("=== Sumas de Riemann en [0, 60] (exacta = {:.2f}) ===".format(exacta))
    metodos = ["izquierda", "derecha", "punto_medio"]
    encabezado = f"{'n':>5} | " + " | ".join(f"{m:>11} {'error':>8}" for m in metodos)
    print(encabezado)
    print("-" * len(encabezado))
    for n in N_REFERENCIA:
        celdas = []
        for m in metodos:
            valor = suma_riemann(R, T0, T1, n, m)
            celdas.append(f"{valor:11.2f} {valor - exacta:+8.2f}")
        print(f"{n:5d} | " + " | ".join(celdas))
    print()


if __name__ == "__main__":
    exacta = verificacion_simbolica()
    verificacion_numerica(exacta)
    tabla_cada_10_min()
    tabla_riemann(exacta)
    print("✔ Todas las verificaciones pasaron.")
