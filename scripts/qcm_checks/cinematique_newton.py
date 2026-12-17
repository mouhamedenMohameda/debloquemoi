"""Contrôles : Cinématique et lois de Newton (src/data/bac-blanc/cinematique-newton.ts)."""
from math import sqrt, cos, sin, radians, tan
from commun import check, cours, proche

cours("nwt-1-01", "nwt-1-02", "nwt-1-05")
g = 10

def racine_pos(a, b, c):
    d = b * b - 4 * a * c
    return max((-b + sqrt(d)) / (2 * a), (-b - sqrt(d)) / (2 * a))

@check("nwt-1-03")
def _(): return -0.5 * g * 2 == -10 and 500 * g * 2 == 10000
@check("nwt-1-04")
def _(): return sqrt(64 + 2 * 1.6 * 60) == 16 and proche(sqrt(64 + 1.6 * 60), 12.6) and proche(8 + 1.6 * 60, 104)
@check("nwt-2-01")
def _(): return proche(0.05 / 0.1, 0.5) and proche(0.03 / 0.05, 0.6) and proche(0.02 / 0.05, 0.4)
@check("nwt-2-02")
def _(): return proche((0.7 - 0.3) / 0.1, 4) and proche(0.4 / 0.05, 8)
@check("nwt-2-03")
def _(): return proche(g * cos(radians(30)), 8.66) and proche(g * sin(radians(30)), 5) and proche(g / cos(radians(30)), 11.5)
@check("nwt-2-04")
def _():
    m, F, f, s = 200, 1660, 500, 0.42
    return proche((F - f - m * g * s) / m, 1.6) and proche((F - f) / m, 5.8) and proche((F - m * g * s) / m, 4.1) and proche((F - f + m * g * s) / m, 10)
@check("nwt-2-05")
def _(): return proche(20 * 0.9, 18) and proche(20 * 0.42, 8.4)
@check("nwt-3-01")
def _(): return proche(-0.2 * g * 1.5 * 0.6, -1.8) and proche(-0.2 * g * 1.5 * 0.79, -2.37) and proche(-0.2 * g * 1.5, -3)
@check("nwt-3-02")
def _(): return proche(sqrt(0.16 + 40), 6.34) and proche(0.4 + sqrt(40), 6.72) and proche(sqrt(40 - 0.16), 6.31)
@check("nwt-3-03")
def _():
    m, F, L, V = 0.5, 2, 2, 2
    return proche(F - m * V**2 / (2 * L), 1.5) and proche(m * V**2 / (2 * L), 0.5) and proche(m * V**2 / (2 * L) - F, -1.5)
@check("nwt-3-04")
def _():
    V0, a = 10, radians(60)
    return proche(g / (2 * V0**2 * cos(a) ** 2), 0.2) and proche(tan(a), sqrt(3)) and proche(g / (2 * V0**2), 0.05) and proche(g / (2 * V0**2 * cos(a)), 0.1)
@check("nwt-3-05")
def _():
    VB, r, t = 2, 0.1, radians(60)
    return proche(sqrt(VB**2 - 2 * g * r * (1 - cos(t))), sqrt(3)) and proche(sqrt(VB**2 - 2 * g * r * sin(t)), 1.51)
@check("nwt-4-01")
def _(): a = (16 - 8) / 5; return proche(a, 1.6) and proche(0.5 * a * 25 + 8 * 5, 60) and proche(0.5 * a * 25, 20)
@check("nwt-4-02")
def _(): return proche(sqrt(256 + 2 * 1.6 * 45), 20) and proche(sqrt(256 + 1.6 * 45), 18.1) and proche(sqrt(256 - 2 * 1.6 * 45), 10.6) and 2 * 31.25 == 62.5
@check("nwt-4-03")
def _():
    k = g / (2 * 400 * 0.81); t = 0.42 / 0.9
    return (proche(racine_pos(-k, t, 45 * 0.42), 53) and proche(t / k, 30.2) and proche(racine_pos(-k, t, 45), 71.2)
            and proche(t / (2 * k), 15.1))
@check("nwt-4-04")
def _(): return proche(sqrt(2 / 31.25), 0.25, rel=2e-2) and proche(2 / 31.25, 0.064) and proche(sqrt(1 / 31.25), 0.179)
@check("nwt-4-05")
def _():
    m, s = 0.05, 0.259
    f = m * (9 - 1) / 2 - m * g * s
    return proche(f, 0.071, rel=3e-2) and proche(m * g * s, 0.13) and proche(0.2 + m * g * s, 0.33)
@check("nwt-5-01")
def _():
    c = (17.5 / 2 - 0.55 / 0.2) / g
    return proche(c, 0.6) and proche(17.5 / 2 / g, 0.875) and proche(sqrt(30.25), 5.5)
@check("nwt-5-02")
def _(): return proche(3.025 - (3.025 - 0.55 * 1.5), 0.825) and proche(3.025 - 0.55 * 1.5, 2.2)
@check("nwt-5-03")
def _():
    m, a0, a = 0.2, g * cos(radians(60)), 2
    return proche(m * (a0 - a), 0.6) and proche(m * a0, 1) and proche(m * a, 0.4) and proche(m * (a0 + a), 1.4)
@check("nwt-5-04")
def _():
    VB, al = 4, radians(60)
    vx, vy = VB * sin(al), -VB * cos(al)
    juste = racine_pos(-g / (2 * vx**2), vy / vx, 2)
    sans_vy = racine_pos(-g / (2 * vx**2), 0, 2)
    vy_haut = racine_pos(-g / (2 * vx**2), -vy / vx, 2)
    vx2, vy2 = VB * cos(al), -VB * sin(al)
    inverse = racine_pos(-g / (2 * vx2**2), vy2 / vx2, 2)
    return proche(juste, 1.61) and proche(sans_vy, 2.19) and proche(vy_haut, 2.99) and proche(inverse, 0.75)
@check("nwt-5-05")
def _():
    m, r, VB, t = 0.5, 0.1, 2, radians(60)
    VC2 = VB**2 - 2 * g * r * (1 - cos(t))
    return (proche(VC2, 3) and proche(m * (VC2 / r + g * cos(t)), 17.5) and proche(m * VC2 / r, 15)
            and proche(m * (VC2 / r - g * cos(t)), 12.5) and proche(m * (VB**2 / r + g * cos(t)), 22.5))
