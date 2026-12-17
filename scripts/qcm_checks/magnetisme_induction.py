"""Contrôles : Force de Laplace et induction (src/data/bac-blanc/magnetisme-induction.ts)."""
from math import pi, sin, cos, radians
from commun import check, cours, proche

cours("mag-1-03", "mag-1-05", "mag-3-04")
MU0 = 4 * pi * 1e-7

@check("mag-1-01")
def _(): return proche(2 * 0.05 * 0.5, 0.05) and proche(2 * 5 * 0.5, 5) and proche(2 * 0.05 / 0.5, 0.2)
@check("mag-1-02")
def _(): return proche(2 * 0.1**2, 2e-2) and proche(2 * 0.1, 0.2) and proche(2 * 10**2, 200)
@check("mag-1-04")
def _(): return proche(MU0 * 1000 / 0.5 * 2, 5.0e-3) and proche(MU0 * 1000 * 2 * 0.5, 1.3e-3, 0.05) and proche(MU0 * 2 / 0.5, 5.0e-6)
@check("mag-2-01")
def _(): return proche(1 * 0.1 * 1 / 10, 0.01) and proche(1 * 0.1 * 1 * 10, 1)
@check("mag-2-02")
def _():
    phi = 1000 * 1.25e-3 * 10e-4
    return proche(phi / 1, 1.25e-3) and proche(1000 * 1.25e-3 * 1e-2, 12.5e-3) and proche(1.25e-3 * 1e-3, 1.25e-6) and proche(1 / phi, 800)
@check("mag-2-03")
def _(): dB = (0 - 3) / 6; return proche(-1e-2 * dB, 5e-3) and proche(-dB, 0.5) and proche(3 * 1e-2, 3e-2)
@check("mag-2-04")
def _(): di = 10 / 8; return proche(-0.1 * di, -0.125) and proche(-di, -1.25) and proche(-0.1 * 5, -0.5)
@check("mag-2-05")
def _(): e = 0.4 * 0.1 * 6; return proche(e / 2, 0.12) and proche(e / 3, 0.08) and proche(e, 0.24) and proche(0.4 * 10 * 6 / 2, 12)
@check("mag-3-01")
def _(): return 2 * 0.1 * 0.5 * sin(0) == 0 and proche(2 * 0.1 * 0.5, 0.1)
@check("mag-3-02")
def _(): F = 3 * 0.1 * 0.4; return proche(0.5 + F, 0.62) and proche(0.5 - F, 0.38) and proche(0.5 + 2 * F, 0.74)
@check("mag-3-03")
def _(): return proche(1.25e-3 / 5, 2.5e-4) and proche(5 / 1.25e-3, 4000) and proche(1.25 / 5, 0.25) and proche(1.25e-3 * 5, 6.25e-3)
@check("mag-3-05")
def _(): i = 1.25 * 4 - 5; return i == 0 and proche(1 * i + 0.1 * 1.25, 0.125)
@check("mag-4-01")
def _():
    I = 0.025 * 1.6**2 / (2 * 0.04 * 0.1 * 0.8)
    return proche(I, 10) and proche(0.025 * 1.6**2 / (0.04 * 0.1 * 0.8), 20) and proche(0.025 * 1.6 / (2 * 0.04 * 0.1 * 0.8), 6.25) and proche(0.025 * 1.6**2 / (2 * 4 * 0.1 * 0.8), 0.1)
@check("mag-4-02")
def _(): return proche((0.34 + 0.16) / 25, 0.02) and proche(0.34 / 25, 0.0136) and proche((0.34 - 0.16) / 25, 0.0072) and proche(0.16 / 25, 0.0064)
@check("mag-4-03")
def _(): e = 0.8 * 0.1 * 6; return proche(e / 3, 0.16) and proche(e / 2, 0.24) and proche(e / 1, 0.48) and proche(0.8 * 10 * 6 / 3, 16)
@check("mag-4-04")
def _(): dB = 3 / 2; return proche(-1e-2 * dB, -1.5e-2) and proche(-dB, -1.5) and proche(-1e-2 * 3, -3e-2)
@check("mag-4-05")
def _():
    F = 1000 * 1 * 0.05 * 0.1
    return proche((0.5 + F) / 50, 0.11) and proche(0.5 / 50, 0.01) and proche((0.5 + F / 1000) / 50, 0.0101) and proche((F - 0.5) / 50, 0.09)
@check("mag-5-01")
def _(): return proche(3 * 0.1 * 0.4, 0.12) and proche(3 * 0.08 * 0.4, 0.096) and proche(3 * 10 * 0.4, 12)
@check("mag-5-02")
def _(): dB = 6e-3 / 10e-3; S = 8e-3; return proche(-S * dB, -4.8e-3) and proche(-S * dB / 2, -2.4e-3) and proche(-dB, -0.6)
@check("mag-5-03")
def _(): dB = -6e-3 / 5e-3; e = -8e-3 * dB; return proche(e, 9.6e-3) and proche(e / 2, 4.8e-3) and proche(e * 2, 1.92e-2)
@check("mag-5-04")
def _():
    a = radians(25); m, F = 0.03, 1 * 0.1 * 1
    return (proche((m * 10 * sin(a) - F * cos(a)) / m, 1.2, 0.03) and proche(10 * sin(a), 4.2)
            and proche((m * 10 * sin(a) - F) / m, 0.89) and proche((m * 10 * sin(a) + F * cos(a)) / m, 7.3))
@check("mag-5-05")
def _():
    pi2 = 10; S = pi * 2.5e-3
    L = 4 * pi * 1e-7 * 2000**2 * S / 0.4
    Lapprox = 4 * pi2 * 1e-7 * 2000**2 * 2.5e-3 / 0.4
    return proche(Lapprox, 0.1) and proche(L, 0.1, 0.02) and proche(4 * pi2 * 1e-7 * 2000 * 2.5e-3 / 0.4, 5e-5) and proche(4 * Lapprox, 0.4) and proche(4 * pi2 * 1e-7 * 2000**2 * 2.5e-3 / 40, 1e-3)
