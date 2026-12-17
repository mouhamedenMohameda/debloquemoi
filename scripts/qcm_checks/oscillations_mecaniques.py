"""Contrôles : Oscillations mécaniques (src/data/bac-blanc/oscillations-mecaniques.ts)."""
from math import sqrt, pi, acos, asin, sin, cos
from commun import check, cours, proche

cours("osc-1-01", "osc-3-02", "osc-3-03")

def amplitude(x0, v0, w): return sqrt(x0**2 + (v0 / w) ** 2)
# Bac C 2022 (π² ≈ 10, donc V0² = 0,1)
m22, K22, x22, V22c = 0.2, 5, 0.03, 0.1
E22 = 0.5 * m22 * V22c + 0.5 * K22 * x22**2

@check("osc-1-02")
def _(): w = sqrt(5 / 0.2); return w == 5 and proche(2 * pi / w, 1.26) and proche(2 * pi * w, 31.4)
@check("osc-1-03")
def _(): return proche(0.5 * 25 * 0.1**2, 0.125) and proche(0.5 * 25 * 0.1, 1.25) and proche(25 * 0.1**2, 0.25) and proche(0.5 * 25 * 10**2, 1250)
@check("osc-1-04")
def _(): return proche(0.125 * 10 / 50, 0.025) and proche(50 / (0.125 * 10), 40)
@check("osc-1-05")
def _(): return proche(0.04 * 10, 0.4) and proche(0.04 / 10, 0.004) and proche(0.04 * 100, 4)
@check("osc-2-01")
def _(): v0 = sqrt(3) / 5; return proche(amplitude(0.02, v0, 10), 0.04) and proche(0.02 + v0 / 10, 0.055) and proche(sqrt(0.02**2 + v0**2), 0.347)
@check("osc-2-02")
def _():
    phi = -pi / 3
    return proche(0.04 * cos(phi), 0.02) and -0.04 * 10 * sin(phi) > 0 and -0.04 * 10 * sin(pi / 3) < 0
@check("osc-2-03")
def _(): phi = pi / 2; return abs(cos(phi)) < 1e-12 and -0.06 * 20 * sin(phi) < 0 and -0.06 * 20 * sin(-phi) > 0
@check("osc-2-04")
def _():
    pi2 = 10; T2 = pi2 / 100
    return proche(50 * T2 / (4 * pi2), 0.125) and proche(50 * (pi / 10) / (2 * pi), 2.5) and proche(1 / 0.125, 8)
@check("osc-2-05")
def _():
    E = 0.5 * 25 * 0.06**2 + 0.5 * 0.25 * 0.8**2
    return proche(E, 0.125) and proche(sqrt(2 * E / 25), 0.1) and proche(sqrt(2 * 0.08 / 25), 0.08)
@check("osc-3-01")
def _(): return proche(2 * pi * sqrt(0.25 / 25), pi / 5) and proche(2 * pi * sqrt(25 / 0.25), 62.8) and proche(sqrt(0.25 / 25), 0.1)
@check("osc-3-04")
def _(): return proche(sqrt(2 * E22 / m22), 0.35) and proche(sqrt(2 * E22 / K22), 0.07) and proche(2 * E22 / m22, 0.1225)
@check("osc-3-05")
def _():
    w = sqrt(K22 / m22); Xm = amplitude(x22, sqrt(V22c), w); phi = acos(x22 / Xm)
    return proche(Xm, 0.07) and proche(phi, 1.128) and -Xm * w * sin(phi) < 0 and proche(asin(3 / 7), 0.443) and proche(pi - phi, 2.01)
@check("osc-4-01")
def _(): return proche(0.5 * 10 * 0.04**2, 8e-3) and proche(0.5 * 10 * 0.04, 0.2) and proche(10 * 0.04**2, 1.6e-2) and proche(0.5 * 10 * 4**2, 80)
@check("osc-4-02")
def _(): v0 = sqrt(3) / 5; return proche(0.5 * 50 * 0.02**2 + 0.5 * 0.5 * v0**2, 0.04) and proche(0.5 * 0.5 * v0**2, 0.03)
@check("osc-4-03")
def _(): T = pi / 5; return proche(0.25 * (2 * pi / T) ** 2, 25) and proche(0.25 * 2 * pi / T, 2.5) and proche(0.25 * (2 * pi / (T / 2)) ** 2, 100) and proche(0.25 / (2 * pi / T) ** 2, 2.5e-3)
@check("osc-4-04")
def _(): return proche(sqrt(2 * 0.08 / 0.25), 0.8) and proche(sqrt(2 * 80 / 0.25), 25.3) and proche(sqrt(2 * 0.045 / 0.25), 0.6)
@check("osc-4-05")
def _(): T = 2 * pi / 20; return proche(2 * pi / T, 20) and proche(2 * pi / (pi / 20), 40)
@check("osc-5-01")
def _(): return proche(amplitude(x22, sqrt(V22c), 5), 0.07) and proche(x22 + sqrt(V22c) / 5, 0.093) and proche(sqrt(x22**2 + V22c), 0.318)
@check("osc-5-02")
def _(): return proche(E22, 1.225e-2) and proche(0.5 * m22 * V22c, 1e-2) and proche(0.5 * K22 * x22**2, 2.25e-3) and proche(2 * E22, 2.45e-2)
@check("osc-5-03")
def _(): w = sqrt(K22 / m22); return w == 5 and K22 / m22 == 25 and proche(acos(3 / 7), 1.128)
@check("osc-5-04")
def _(): return proche(sqrt(2 * E22 / m22), 0.35) and proche(sqrt(2 * E22 / K22), 0.07)
@check("osc-5-05")
def _(): return proche(sqrt(2 * E22 / K22), 0.07) and proche(sqrt(2 * E22 / m22), 0.35) and proche(2 * E22 / K22, 0.0049)
