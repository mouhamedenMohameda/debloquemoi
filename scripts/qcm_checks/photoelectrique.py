"""Contrôles : Effet photoélectrique et niveaux d'énergie (src/data/bac-blanc/photoelectrique.ts)."""
from math import sqrt
from commun import check, cours, proche

cours("pho-1-02", "pho-1-03")
h, c, e, m = 6.62e-34, 3e8, 1.6e-19, 9.1e-31
hc = h * c
def En(n): return -13.6 / n**2
VC22 = sqrt(2 * e * 1.15 / m)

@check("pho-1-01")
def _(): W = hc / 0.48e-6; return proche(W, 4.14e-19) and proche(W / e, 2.59) and proche(e / W, 0.39) and proche(hc / 0.48 / e, 2.59e-6)
@check("pho-1-04")
def _(): return proche(En(3), -1.51) and proche(-13.6 / 3, -4.53) and proche(-13.6 * 3, -40.8)
@check("pho-1-05")
def _(): W0 = 1.9 * e; return proche(hc / W0, 0.653e-6) and proche(hc / 1.9, 1.0e-25, 0.05) and proche(W0 / h, 4.6e14) and proche(W0 / hc, 1.53e6)
@check("pho-2-01")
def _(): return proche(VC22, 6.4e5) and proche(sqrt(e * 1.15 / m), 4.5e5) and proche(VC22**2, 4.0e11, 0.02) and proche(sqrt(2 * 1.15 / m), 1.6e15)
@check("pho-2-02")
def _():
    W, Ec = hc / 410e-9, e * 1.15
    return proche(W - Ec, 3.0e-19) and proche(W + Ec, 6.7e-19) and proche(W, 4.8e-19) and proche(Ec, 1.8e-19, 0.03)
@check("pho-2-03")
def _(): W1, W2 = hc / 0.49e-6 / e, hc / 0.4e-6 / e; return W1 > 2.26 and W2 > 2.26 and proche(W1, 2.53) and proche(W2, 3.10)
@check("pho-2-04")
def _(): return proche(1 / 1.85e6, 0.54e-6) and proche(hc / (e * 2.3), 0.54e-6)
@check("pho-2-05")
def _():
    n = 1e-2 * 1e-3 / 4.14e-19
    return proche(n * e, 3.9e-6) and proche(1e-3 / 4.14e-19 * e, 3.9e-4) and proche(1e-4 * 1e-3 / 4.14e-19 * e, 3.9e-8) and proche(n, 2.4e13)
@check("pho-3-01")
def _(): U1, U2 = hc / 0.49e-6 / e - 2.06, hc / 0.4e-6 / e - 2.06; return U2 > U1 and proche(U2, 1.04) and proche(U1, 0.47)
@check("pho-3-02")
def _():
    dE = En(3) - En(1)
    return proche(dE, 12.09) and proche(hc / (dE * e), 103e-9) and proche(hc / (1.51 * e), 822e-9) and proche(hc / (13.6 * e), 91e-9) and proche(hc / dE, 1.6e-26, 0.03)
@check("pho-3-03")
def _():
    V0 = sqrt(2 * e * 10 / m); VC = 6.36e5
    return proche(sqrt(V0**2 + VC**2), 1.98e6) and proche(V0, 1.88e6) and proche(V0 + VC, 2.51e6) and proche(sqrt(V0**2 - VC**2), 1.76e6)
@check("pho-3-04")
def _(): Ec = 0.5 * m * (5e5) ** 2 / e; W = hc / 0.48e-6 / e; return proche(Ec, 0.71) and proche(W - Ec, 1.9, 0.02) and proche(W + Ec, 3.3)
@check("pho-3-05")
def _(): a = 2.3 / 1.85e6; return proche(a, 1.243e-6) and proche(a * e / c, 6.63e-34) and proche(a * c / e, 2.3e21, 0.02) and proche(a * e * c, 6.0e-17)
@check("pho-4-01")
def _(): return proche(hc / 0.49e-6, 4.05e-19) and proche(hc / 0.4e-6, 4.97e-19) and proche(hc / 0.49, 4.05e-25) and proche(hc / 0.49e-6 / e, 2.53)
@check("pho-4-02")
def _():
    W, W0, W0K = hc / 0.49e-6, 2.06 * e, 2.26 * e
    return (proche(sqrt(2 * (W - W0) / m), 4.1e5) and proche(sqrt((W - W0) / m), 2.9e5)
            and proche(sqrt(2 * W / m), 9.4e5) and proche(sqrt(2 * (W - W0K) / m), 3.1e5))
@check("pho-4-03")
def _():
    VA, VC = 1.5e6, 4.08e5
    return proche(m / (2 * e) * (VA**2 - VC**2), 5.9) and proche(m / (2 * e) * VA**2, 6.4) and proche(m / (2 * e) * (VA**2 + VC**2), 6.9) and proche(m / (2 * e) * 1500**2, 6.4e-6)
@check("pho-4-04")
def _(): return proche(En(2) - En(1), 10.2) and proche(-En(2), 3.4) and proche(-En(1) - En(2), 17) and proche(13.6 / 2, 6.8)
@check("pho-4-05")
def _(): return proche(3.0e-19 / h, 4.5e14) and proche(h / 3.0e-19, 2.2e-15) and proche(c / 410e-9, 7.3e14) and proche(1.88 / h, 2.8e33, 0.02)
@check("pho-5-01")
def _(): return proche(e * 1.15, 1.84e-19) and proche(1.15 / e, 7.2e18)
@check("pho-5-02")
def _():
    h2 = 6.63e-34; I = 1e-2 * e * 1.04e-3 * 0.6e-6 / (h2 * c)
    return proche(I, 5.0e-6) and proche(I * 100, 5.0e-4) and proche(I / e, 3.1e13, 0.02) and proche(I / 100, 5.0e-8)
@check("pho-5-03")
def _(): return proche(6.63e-34 * c * 1.85e6 / e, 2.3) and proche(hc * 1.85e6 / e, 2.3)
@check("pho-5-04")
def _(): return proche(0 - En(2), 3.4) and proche(En(2) - En(1), 10.2)
@check("pho-5-05")
def _():
    dE = En(4) - En(2)
    return proche(dE, 2.55) and proche(hc / (dE * e), 487e-9) and proche(hc / (0.85 * e), 1461e-9) and proche(hc / (3.4 * e), 365e-9) and proche(hc / ((En(4) - En(1)) * e), 97e-9)
