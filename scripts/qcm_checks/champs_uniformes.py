"""Contrôles : Particules dans un champ uniforme (src/data/bac-blanc/champs-uniformes.ts)."""
from math import sqrt, asin, degrees
from commun import check, cours, proche

cours("chu-1-01", "chu-1-02", "chu-1-03", "chu-1-05", "chu-3-02", "chu-3-03")
e, mp, me = 1.6e-19, 1.67e-27, 9.1e-31

def v_acc(q, U, m): return sqrt(2 * q * U / m)

@check("chu-1-04")
def _(): return proche(8350 * 0.06, 501) and proche(8350 * 6, 50100) and proche(8350 / 0.06, 1.39e5)
@check("chu-2-01")
def _():
    m = 200 * mp
    return (proche(v_acc(2 * e, 1e3, m), 4.38e4) and proche(v_acc(e, 1e3, m), 3.10e4)
            and proche(2 * 2 * e * 1e3 / m, 1.92e9) and proche(sqrt(4 * 2 * e * 1e3 / m), 6.19e4))
@check("chu-2-02")
def _(): E, B = 6.38e4, 3.2e-2; return proche(E / B, 1.99e6) and proche(E * B, 2.04e3) and proche(B / E, 5.0e-7) and proche(E / B**2, 6.2e7)
@check("chu-2-03")
def _():
    m, V, r = me, 1e7, 0.2
    return proche(m * V / (e * r), 2.84e-4) and proche(e * r / (m * V), 3.52e3) and proche(m * V**2 / (e * r), 2.84e3) and proche(m * V / (e * 2 * r), 1.42e-4)
@check("chu-2-04")
def _(): return proche(10.02 / 6, 1.67) and proche(10.02 / 3, 3.34) and proche(10.02 / 2, 5.01)
@check("chu-2-05")
def _(): return round(e * 1 * 1.67e-2 / 4e4 / mp) == 40
@check("chu-3-01")
def _():
    m1, m2, U0, B = 7.31e-26, 7.47e-26, 4e3, 0.25
    r1 = sqrt(2 * m1 * U0 / e) / B
    r2 = r1 * sqrt(m2 / m1)
    return (proche(2 * (r2 - r1), 5.3e-3) and proche(2 * (r1 * m2 / m1 - r1), 10.6e-3) and proche(r2 - r1, 2.63e-3))
@check("chu-3-04")
def _(): a, V0 = 4e11, 2e5; return proche(a / (2 * V0**2 * 0.5), 10) and proche(a / (2 * V0**2), 5) and proche(a / (2 * V0**2 * sqrt(0.5)), 7.07) and proche(a / (V0**2 * 0.5), 20)
@check("chu-3-05")
def _(): x = 1 / 20; return proche(x, 0.05) and proche(10 * x**2 - x, -0.025) and proche(10 * 0.1**2 - 0.1, 0, rel=1) and abs(10 * 0.01 - 0.1) < 1e-12
@check("chu-4-01")
def _(): return proche(v_acc(2 * e, 1e3, 202 * mp), 4.36e4) and proche(v_acc(e, 1e3, 202 * mp), 3.08e4) and proche(2 * 2 * e * 1e3 / (202 * mp), 1.90e9)
@check("chu-4-02")
def _(): return 6e4 / 1 == 6e4 and not proche(v_acc(2 * e, 1e3, 200 * mp), 6e4)
@check("chu-4-03")
def _(): return proche(e * 1.44e-2 / 6e4, 3.84e-26) and proche(e * 2.88e-2 / 6e4, 7.68e-26) and proche(e * 1.44e-2 * 6e4, 1.38e-16) and proche(e * 1.44 / 6e4, 3.84e-24)
@check("chu-4-04")
def _(): return proche(degrees(asin(4e11 * 0.1 / 4e10)) / 2, 45)
@check("chu-4-05")
def _():
    V, E = 4e4, 2e3
    c1, c2 = e * E / (2 * 40 * mp * V**2), e * E / (2 * 80 * mp * V**2)
    return proche(c1, 1.5) and proche(c2, 0.75) and proche(c1 * 0.04 + c2 * 0.04, 0.09) and proche(c1 * 0.04 - c2 * 0.04, 0.03) and proche(1.5 * 0.2 + 0.75 * 0.2, 0.45)
@check("chu-5-01")
def _():
    m1, U0, B = 7.31e-26, 4e3, 0.25
    s = sqrt(2 * m1 * U0 / e)
    return proche(s / B, 0.242) and proche(s, 0.0605) and proche(2 * s / B, 0.484) and proche(s * B, 0.0151)
@check("chu-5-02")
def _(): a, d = 0.5, 0.1; return proche((d * d + a * a) / (2 * d), 1.3) and proche((a * a - d * d) / (2 * d), 1.2) and proche(sqrt(a * a + d * d), 0.51)
@check("chu-5-03")
def _(): E, B, r = 6.38e4, 3.2e-2, 1.3; return proche(E / (r * B**2), 4.8e7) and proche(E / (r * B), 1.53e6) and proche(r * B**2 / E, 2.09e-8)
@check("chu-5-04")
def _(): qm = 4.8e7; return round(2 * e / qm / (1835 * me)) == 4 and round(e / qm / (1835 * me)) == 2
@check("chu-5-05")
def _():
    m, V0, r = me, 1e7, 0.2
    E = 2 * m * V0**2 * r / (e * 0.04)
    return proche(E, 5.69e3) and proche(m * V0**2 * r / (e * 0.04), 2.84e3) and proche(2 * m * V0**2 * 20 / (e * 400), 56.9)
