"""
Escena Manim Community: sumas de Riemann para la carga de un servidor web.
Cálculo Integral - UTP

Render:
    manim -qh math-engine/escenas_manim.py SumasRiemannServidor
    cp media/videos/escenas_manim/1080p60/SumasRiemannServidor.mp4 web/public/videos/
"""

import numpy as np
from manim import (
    BLUE_C, DOWN, GREY_B, LEFT, ORANGE, RIGHT, UP, UR, WHITE, YELLOW,
    Axes, Create, DashedLine, DecimalNumber, Dot, FadeIn, FadeOut, MathTex,
    ReplacementTransform, Scene, Tex, VGroup, Write,
)

N_VALORES = [6, 12, 30, 60, 120]
S60_EXACTA = 8000 * (1 - np.exp(-3))


def R(t):
    return 100 + 5 * t * np.exp(-t / 20)


def suma_punto_medio(n, a=0.0, b=60.0):
    dx = (b - a) / n
    x = a + (np.arange(n) + 0.5) * dx
    return float(np.sum(R(x)) * dx)


class SumasRiemannServidor(Scene):
    def construct(self):
        titulo = Tex(r"Carga de un servidor web: $R(t) = 100 + 5t\,e^{-t/20}$").scale(0.75)
        titulo.to_edge(UP)

        ejes = Axes(
            x_range=[0, 60, 10],
            y_range=[0, 150, 25],
            x_length=10,
            y_length=5.2,
            axis_config={"include_numbers": True, "font_size": 24, "color": GREY_B},
            tips=False,
        ).to_edge(DOWN, buff=0.6)
        etiquetas = ejes.get_axis_labels(
            Tex("t (min)").scale(0.6), Tex("sol/min").scale(0.6)
        )

        curva = ejes.plot(R, x_range=[0, 60], color=BLUE_C, stroke_width=4)

        self.play(Write(titulo))
        self.play(Create(ejes), FadeIn(etiquetas))
        self.play(Create(curva), run_time=2)

        # Máximo en t = 20
        p_max = ejes.c2p(20, R(20))
        punto = Dot(p_max, color=YELLOW)
        guia_v = DashedLine(ejes.c2p(20, 0), p_max, color=YELLOW, stroke_width=2)
        guia_h = DashedLine(ejes.c2p(0, R(20)), p_max, color=YELLOW, stroke_width=2)
        texto_max = MathTex(r"R(20) = 100 + 100e^{-1} \approx 136.79", color=YELLOW)
        texto_max.scale(0.6).next_to(punto, UR, buff=0.15)
        self.play(Create(guia_v), Create(guia_h), FadeIn(punto), Write(texto_max))
        self.wait(1)
        self.play(FadeOut(guia_h), FadeOut(texto_max))

        # Sumas de Riemann (punto medio)
        panel = VGroup()
        rects = None
        for n in N_VALORES:
            nuevos = ejes.get_riemann_rectangles(
                curva,
                x_range=[0, 60],
                dx=60 / n,
                input_sample_type="center",
                stroke_width=0.5 if n <= 30 else 0,
                fill_opacity=0.65,
                color=[BLUE_C, ORANGE],
            )
            valor = suma_punto_medio(n)
            nuevo_panel = VGroup(
                MathTex(rf"n = {n}"),
                VGroup(MathTex(r"M_n \approx"), DecimalNumber(valor, num_decimal_places=2)).arrange(RIGHT),
                VGroup(MathTex(r"\text{error} \approx"), DecimalNumber(valor - S60_EXACTA, num_decimal_places=2, include_sign=True)).arrange(RIGHT),
            ).arrange(DOWN, aligned_edge=LEFT).scale(0.6).to_corner(UR).shift(DOWN * 0.8)

            if rects is None:
                self.play(Create(nuevos), FadeIn(nuevo_panel), run_time=1.5)
            else:
                self.play(
                    ReplacementTransform(rects, nuevos),
                    ReplacementTransform(panel, nuevo_panel),
                    run_time=1.5,
                )
            rects, panel = nuevos, nuevo_panel
            self.bring_to_front(curva, punto)
            self.wait(1)

        # Cierre: área exacta S(60)
        area = ejes.get_area(curva, x_range=(0, 60), color=ORANGE, opacity=0.75)
        resultado = MathTex(
            r"S(60) = \int_0^{60} R(t)\,dt = 8000\left(1 - e^{-3}\right) \approx 7601.70",
            color=WHITE,
        ).scale(0.6).next_to(titulo, DOWN, buff=0.25)
        self.play(FadeOut(rects), FadeIn(area), ReplacementTransform(panel, resultado), run_time=2)
        self.bring_to_front(curva, punto)
        self.wait(3)
