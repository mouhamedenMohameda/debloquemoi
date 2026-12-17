"""Contrôles : Gravitation et satellites (src/data/bac-blanc/gravitation.ts)."""
from math import sqrt, pi
from commun import check, cours, proche

cours("grav-1-02", "grav-1-03", "grav-1-04", "grav-1-05", "grav-3-03", "grav-3-05", "grav-4-03")
G, M = 6.67e-11, 6e24
MS, rs = 2e30, 1.5e11
r_iss = 6.8e6

@check("grav-1-01")
def _(): return proche(G * M * 1000 / r_iss**2, 8.65e3) and proche(G * M * 1000 / r_iss, 5.89e10) and proche(G * M * 1000 / 4e5**2, 2.50e6) and proche(G * M * 1000 / 6.8e3**2, 8.65e9)
@check("grav-2-01")
def _(): return proche(sqrt(G * M / r_iss), 7.67e3) and proche(sqrt(G * M / 4e5), 3.16e4) and proche(sqrt(G * M / 6.4e6), 7.91e3) and proche(G * M / r_iss, 5.89e7)
@check("grav-2-02")
def _():
    V = sqrt(G * M / r_iss)
    return proche(2 * pi * r_iss / V, 5.57e3) and proche(2 * pi * 4e5 / V, 328) and proche(r_iss / V, 886) and proche(2 * pi * 6.4e6 / V, 5.24e3)
@check("grav-2-03")
def _(): return proche(G * M / r_iss**2, 8.65) and proche(G * M / 6.4e6**2, 9.77) and proche(G * M / 4e5**2, 2.5e3)
@check("grav-2-04")
def _(): return proche(sqrt(G * MS / rs), 2.98e4) and proche(G * MS / rs, 8.89e8) and proche(sqrt(G * MS / 1.5e8), 9.43e5) and proche(sqrt(2 * G * MS / rs), 4.22e4)
@check("grav-2-05")
def _():
    T = 2 * pi * rs / sqrt(G * MS / rs)
    return round(T / 86400) == 366 and proche(T / 3600, 8779) and proche(rs / sqrt(G * MS / rs) / 86400, 58) and proche(T / 2 / 86400, 183)
@check("grav-3-01")
def _(): m, r1 = 1000, 6.7e6; return proche(-G * M * m / (2 * r1), -2.99e10) and proche(-G * M * m / r1, -5.97e10) and proche(-G * M * m / (4 * r1), -1.49e10)
@check("grav-3-02")
def _(): return proche(4.22e7 - 6.38e6, 3.58e7) and proche(4.22e7 + 6.38e6, 4.86e7)
def masse_terre(r, T): return 4 * pi**2 * r**3 / (G * T**2)
@check("grav-3-04")
def _():
    T = 27.3 * 86400
    return (proche(masse_terre(3.85e8, T), 6.07e24) and proche(masse_terre(3.85e5, T), 6.07e15)
            and proche(masse_terre(3.85e8, 27.3), 4.5e34) and proche(4 * pi**2 * 3.85e8**2 / (G * T**2), 1.58e16))
@check("grav-4-01")
def _(): return proche(masse_terre(3.85e8, 27.3 * 86400), 6.07e24)
@check("grav-4-02")
def _():
    r = (G * 6.07e24 * 86400**2 / (4 * pi**2)) ** (1 / 3)
    return proche(r, 4.25e7) and proche(r - 6.38e6, 3.61e7) and proche(r + 6.38e6, 4.88e7)
@check("grav-4-04")
def _(): return proche(G * MS / rs**2, 5.93e-3) and proche(G * MS / rs, 8.89e8)
@check("grav-4-05")
def _():
    T = 2 * pi * r_iss / sqrt(G * M / r_iss)
    return proche(86400 / T, 15.5) and proche(T / 86400, 0.064)
@check("grav-5-01")
def _():
    GMT2 = G * M * 7.5e9
    return proche((GMT2 / 40) ** (1 / 3), 4.22e7) and proche((GMT2 / (2 * pi)) ** (1 / 3), 7.8e7) and proche(GMT2 / 40, 7.5e22)
@check("grav-5-02")
def _():
    m, r1, r2 = 1000, 6.7e6, 4.22e7
    return proche(G * M * m / 2 * (1 / r1 - 1 / r2), 2.5e10) and proche(G * M * m * (1 / r1 - 1 / r2), 5.0e10) and proche(G * M * m / (2 * r1), 3.0e10)
@check("grav-5-03")
def _(): r1 = 6.7e6; return proche(sqrt(G * M / r1), 7.73e3) and proche(sqrt(G * M / 6.38e6), 7.92e3) and proche(sqrt(2 * G * M / r1), 1.09e4) and proche(G * M / r1, 5.97e7)
@check("grav-5-04")
def _():
    r1 = 6.7e6
    return (proche(2 * pi * sqrt(r1**3 / (G * M)), 5.45e3) and proche(sqrt(r1**3 / (G * M)), 867)
            and proche(2 * pi * r1**3 / (G * M), 4.7e6) and proche(2 * pi * r1 / sqrt(G * M), 2.1))
@check("grav-5-05")
def _(): Ec = G * M * 1000 / (2 * 6.7e6); return proche(Ec, 2.99e10) and proche(-2 * Ec, -5.97e10)
