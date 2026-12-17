"""Contrôles : Ondes mécaniques et lumière (src/data/bac-blanc/ondes.ts)."""
from math import pi, sin, cos
from commun import check, cours, proche

cours("ond-1-02", "ond-1-03", "ond-3-03")

def frac(v): return v - round(v)

@check("ond-1-01")
def _(): return proche(10 / 50, 0.2) and proche(10 * 50, 500) and proche(50 / 10, 5)
@check("ond-1-04")
def _(): return proche(0.6e-6 * 1 / 1.2e-3, 5e-4) and proche(0.6e-6 * 1.2e-3 / 1, 7.2e-10)
@check("ond-1-05")
def _(): return proche(0.10 / 0.20, 0.5)
@check("ond-2-01")
def _(): V = 0.6 / 0.06; return proche(V / 0.2, 50) and proche(0.2 / V, 0.02) and proche(1 / 0.06, 16.7)
@check("ond-2-02")
def _(): return proche(0.25 / 5, 0.05) and proche(5 / 0.25, 20) and proche(0.1 / 5, 0.02) and proche(0.25 * 5, 1.25)
@check("ond-2-03")
def _():
    lam = 40 / 100; phi = -pi / 2 - 2 * pi * 0.3 / lam; phi_faux = -pi / 2 + 2 * pi * 0.3 / lam
    return proche(lam, 0.4) and abs(cos(phi) - 1) < 1e-12 and abs(cos(phi_faux) + 1) < 1e-12 and proche(0.3 / 40, 7.5e-3)
@check("ond-2-04")
def _(): return proche(2e-3 * 200 * pi, 1.26) and proche(2e-3 * 100, 0.2) and proche(2e-3 * (200 * pi) ** 2, 790)
@check("ond-2-05")
def _(): return proche(1.75 / 0.5, 3.5)
@check("ond-3-01")
def _(): phi = pi / 2; return abs(cos(phi)) < 1e-12 and -3e-3 * 100 * pi * sin(phi) < 0 and -3e-3 * 100 * pi * sin(-phi) > 0
@check("ond-3-02")
def _():
    bons = [k for k in range(0, 20) if 0 < 0.05 + 0.2 * k <= 1]
    faux = [k for k in range(0, 40) if 0 < 0.05 + 0.1 * k <= 1]
    return len(bons) == 5 and len(faux) == 10
@check("ond-3-04")
def _(): i = 0.52e-6 * 1 / 1e-3; return proche(2 * i, 1.04e-3) and proche(i, 0.52e-3) and proche(2.5 * i, 1.30e-3) and proche(1.5 * i, 0.78e-3)
@check("ond-3-05")
def _():
    vis = [k for k in range(1, 20) if 0.4 <= 3 / k <= 0.75]
    return vis == [4, 5, 6, 7] and proche(3 / 8, 0.375)
@check("ond-4-01")
def _(): lam = 2 * 0.1; return proche(10 / lam, 50) and proche(10 / 0.1, 100) and proche(10 / 20, 0.5) and proche(lam / 10, 0.02)
@check("ond-4-02")
def _(): return proche(1.5 * 0.2 / 10, 0.03) and proche(0.2 / 10, 0.02) and proche(0.1 / 10, 0.01) and proche(0.15 / 10, 0.015)
@check("ond-4-03")
def _(): return proche(0.5 / 5, 0.1) and proche(0.5 * 5, 2.5) and proche(5 / 0.5, 10) and proche(1 / 50, 0.02)
@check("ond-4-04")
def _(): return proche((0.5 - 0.3) / 0.4, 0.5)
@check("ond-4-05")
def _(): lam = 1e-3 * 0.6e-3 / 1; return proche(lam, 0.6e-6) and 0.59e-6 <= lam <= 0.61e-6 and proche(0.6e-3 * 1 / 1e-3, 0.6)
@check("ond-5-01")
def _(): return proche(0.6 / 0.06, 10) and proche(0.2 / 0.06, 3.33) and proche(0.06 / 0.6, 0.1)
@check("ond-5-02")
def _(): lam = 10 / 50; return proche(2 * pi / lam, 10 * pi) and proche(100 * pi / 10, 10 * pi)
@check("ond-5-03")
def _(): lam = 0.2; return proche(lam / 4, 0.05) and proche(3 * lam / 4, 0.15)
@check("ond-5-04")
def _(): k = max(k for k in range(1, 20) if 3 / k >= 0.4); return k == 7 and proche(3 / k, 0.43) and proche(3 / 6, 0.5)
@check("ond-5-05")
def _(): return proche(1 / 10, 0.1) and proche(10 / 1, 10) and proche(1 / 50, 0.02)
