"""Contrôles : Dipôles RC, RL et circuit RLC (src/data/bac-blanc/circuits-rlc.ts)."""
from math import pi, sqrt, exp, cos
from commun import check, cours, proche

cours("rlc-1-02", "rlc-3-02")
W22 = 2 * pi / 9.6e-3
L22 = 52.5 / W22

@check("rlc-1-01")
def _(): return proche(50 * 20e-6, 1e-3) and proche(50 * 20e-3, 1) and proche(1 / (50 * 20e-6), 1000) and proche(50 / 20e-6, 2.5e6)
@check("rlc-1-03")
def _(): return proche(0.06 / 24, 2.5e-3) and proche(24 / 0.06, 400) and proche(0.06 / 20, 3e-3) and proche(0.06 * 24, 1.44)
@check("rlc-1-04")
def _(): w = 1 / sqrt(0.1 * 10e-6); return proche(w, 1000) and proche(w / (2 * pi), 159) and proche(2 * pi * w, 6283) and proche(1 / (2 * pi * sqrt(0.1 * 10e-3)), 5.0)
@check("rlc-1-05")
def _(): return proche(0.5 * 2.5e-6 * 16, 2e-5) and proche(2.5e-6 * 4, 1e-5) and proche(0.5 * 2.5e-6 * 4, 5e-6) and proche(0.5 * 2.5 * 16, 20)
@check("rlc-2-01")
def _(): return proche(6 / 100, 0.06) and proche(100 / 6, 16.7) and proche(6 * 100, 600) and proche(50 / 100, 0.5)
@check("rlc-2-02")
def _(): return proche(6 / 0.1 - 50, 10) and proche(6 / 0.1, 60) and proche(6 / 0.1 + 50, 110)
@check("rlc-2-03")
def _(): return proche(1e-4 * 0.1 / 4, 2.5e-6) and proche(0.1 * 0.1 / 4, 2.5e-3) and proche(4 / (1e-4 * 0.1), 4e5) and proche(1e-4 * 0.1, 1e-5)
@check("rlc-2-04")
def _(): return proche(20 / 1.6, 12.5) and proche(1.6 / 20, 0.08) and proche(20 * 1.6, 32)
@check("rlc-2-05")
def _(): return proche(2 * pi / 8, pi / 4) and proche(pi / 8, pi / 8) and proche(2 * pi * 8, 16 * pi)
@check("rlc-3-01")
def _(): return proche(2.5e-3 * 24, 0.06) and proche(2.5e-3 * 20, 0.05) and proche(2.5e-3 / 24, 1.0e-4, 0.05) and proche(2.5e-3 * 4, 0.01)
@check("rlc-3-03")
def _(): return proche(100 * (0.54 / 0.5 - 1), 8) and proche(100 * 0.54 / 0.5, 108) and proche(100 * 0.5 / 0.54, 92.6)
@check("rlc-3-04")
def _():
    w, C = 1250 * pi, 1.1e-6
    return proche(1 / (C * w**2), 5.9e-2) and proche(1 / (C * w), 231) and proche(1 / (C * 1250**2), 0.58) and proche(1 / (C * 625**2), 2.33)
@check("rlc-3-05")
def _(): return proche(52.5 / cos(pi / 4), 74.2) and proche(52.5 * cos(pi / 4), 37.1)
@check("rlc-4-01")
def _(): return proche(2.4 / 0.1 - 20, 4) and proche(2.4 / 0.1 + 20, 44) and proche(2.4 * 0.1, 0.24)
@check("rlc-4-02")
def _(): return proche(6 * (1 - exp(-1)), 3.79) and proche(6 * exp(-1), 2.21)
@check("rlc-4-03")
def _(): return proche(6 / 50, 0.12) and proche(6 * 50, 300) and proche(6 / 60, 0.1)
@check("rlc-4-04")
def _(): return proche(1e-4 * 0.1, 1e-5) and proche(0.1 * 0.1, 1e-2)
@check("rlc-4-05")
def _():
    L = 0.06
    return (proche(1 / (4 * pi**2 * 1e8 * L), 4.2e-9) and proche(1 / (4 * pi**2 * 100 * L), 4.2e-3)
            and proche(1 / (1e8 * L), 1.67e-7) and proche(1 / (2 * pi * 1e4 * L), 2.65e-4))
@check("rlc-5-01")
def _(): return proche(L22, 8.0e-2) and proche(40 / W22, 6.1e-2) and proche(52.5 / (W22 / (2 * pi)), 0.50) and proche(52.5 * W22, 3.4e4, 0.02)
@check("rlc-5-02")
def _(): Z = 52.5 / cos(pi / 4); return proche(100 / Z, 1.35) and proche(100 / 52.5, 1.9) and proche(100 / Z / sqrt(2), 0.95) and proche(100 / 40, 2.5)
@check("rlc-5-03")
def _():
    N = W22 / (2 * pi)
    return proche(1 / (L22 * W22**2), 2.9e-5) and proche(1 / (L22 * W22), 1.9e-2) and proche(1 / (L22 * N**2), 1.1e-3, 0.05) and proche(L22 * W22**2, 3.4e4, 0.02)
@check("rlc-5-04")
def _():
    Im = 2 / 100
    return proche(Im / (2 * pi * 160 * 8), 2.5e-6) and proche(Im / (160 * 8), 1.6e-5, 0.03) and proche(Im / (2 * pi * 160 * 2), 9.9e-6) and proche(8 / (2 * pi * 160 * Im), 0.40)
@check("rlc-5-05")
def _():
    Im = 0.02
    return proche(2.8 / (2 * pi * 160 * Im), 0.14) and proche(2.8 / (160 * Im), 0.88, 0.02) and proche(8 / (2 * pi * 160 * Im), 0.40) and proche(5.2 / (2 * pi * 160 * Im), 0.26)
