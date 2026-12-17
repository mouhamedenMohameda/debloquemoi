"""Contrôles : Radioactivité et réactions nucléaires (src/data/bac-blanc/nucleaire.ts)."""
from math import exp, log, sqrt
from commun import check, cours, proche

cours("nuc-1-03", "nuc-1-05")
J = 86400; AN = 365.25 * J
E_RA = 0.0053 * 931.5
D_U = 232.0371548 - 228.0287411 - 4.0026
M_RN, M_A = 221.9703, 4.0015
EA = E_RA * M_RN / (M_RN + M_A)
N0_I = 0.8e-3 / 2.176e-25
LAM_I = log(2) / (8 * J)
DM_F = 2.01355 + 3.01550 - 4.00150 - 1.00866
E_F = DM_F * 931.5

@check("nuc-1-01")
def _(): return 131 - 53 == 78 and 131 + 53 == 184
@check("nuc-1-02")
def _(): return 83 + 1 == 84 and (210 - 4, 83 - 2) == (206, 81)
@check("nuc-1-04")
def _(): return proche(LAM_I, 1.0e-6) and proche(log(2) / 8, 8.7e-2) and proche(1 / (8 * J), 1.4e-6, 0.04) and proche(8 * J / log(2), 1.0e6)
@check("nuc-2-01")
def _(): x = (238 - 226) // 4; y = 88 + 2 * x - 92; return (x, y) == (3, 2) and 238 - 226 == 12
@check("nuc-2-02")
def _(): return proche(E_RA, 4.94) and proche(E_RA * 1.6e-13, 7.9e-13)
@check("nuc-2-03")
def _(): return 8 / 2 ** (90 // 30) == 1 and proche(8 / 3, 2.67) and 8 / 2 == 4 and 8 / 2 ** 4 == 0.5
@check("nuc-2-04")
def _(): return proche(N0_I, 3.68e21) and proche(0.8 / 2.176e-25, 3.68e24) and proche(1 / N0_I, 2.72e-22) and proche(0.8e-3 * 2.176e-25, 1.74e-28)
@check("nuc-2-05")
def _(): return proche(log(2) / 0.14, 4.95) and proche(0.14 * log(2), 0.097) and proche(1 / 0.14, 7.1) and proche(25 / 0.14, 179)
@check("nuc-3-01")
def _():
    l = log(2 / 1.6) / 4
    return proche(log(2) / l, 12.4) and proche(1 / l, 17.9) and proche(log(2) ** 2 / l, 8.6)
@check("nuc-3-02")
def _(): return proche(EA, 4.85) and proche(E_RA / 2, 2.47) and proche(E_RA - EA, 0.087, 0.02)
@check("nuc-3-03")
def _(): n = log(1000) / log(2); return round(n) == 10 and 10 * 30 == 300 and 500 * 30 == 15000 and proche(log(1000) * 30, 207)
@check("nuc-3-04")
def _(): return D_U > 0 and proche(D_U * 931.5, 5.42) and proche(D_U, 0.0058)
@check("nuc-3-05")
def _():
    A0, l = exp(25), 0.14 / J
    return proche(A0 / l, 4.4e16) and proche(A0 * l, 1.2e5, 0.03) and proche(A0 / 0.14, 5.1e11) and proche(25 / l, 1.5e7, 0.03)
@check("nuc-4-01")
def _(): return (232 - 228, 92 - 90) == (4, 2)
@check("nuc-4-02")
def _(): return proche(D_U * 931.5, 5.42) and proche(D_U * 931.5 * 1.6e-13, 8.7e-13) and proche(4.0026 * 931.5, 3.73e3)
@check("nuc-4-03")
def _():
    T = 69.8 * AN
    return proche(log(2) / T, 3.15e-10) and proche(log(2) / 69.8, 9.93e-3) and proche(1 / T, 4.54e-10) and proche(log(2) / (69.8 * J), 1.15e-7)
@check("nuc-4-04")
def _(): return proche(LAM_I * N0_I, 3.69e15) and proche(log(2) / 8 * N0_I, 3.2e20) and proche(N0_I / LAM_I, 3.67e27)
@check("nuc-4-05")
def _(): return proche(8 * log(5) / log(2), 18.6) and proche(8 * log(1.25) / log(2), 2.6) and proche(8 * log(5), 12.9)
@check("nuc-5-01")
def _():
    return proche(E_F, 17.6) and proche(DM_F, 0.0189) and proche(E_F * 1.6e-13, 2.8e-12) and proche((2.01355 + 3.01550 - 4.00150 + 1.00866) * 931.5, 1897)
@check("nuc-5-02")
def _():
    hc = 6.62e-34 * 3e8
    return proche(hc / (17.6 * 1.6e-13), 7.1e-14) and proche(hc / 17.6, 1.13e-26) and proche(hc / (17.6 * 1.6e-19), 7.1e-8) and proche(17.6 * 1.6e-13 / hc, 1.4e13, 0.02)
@check("nuc-5-03")
def _():
    l = log(2) / 12.4
    return proche(2e6 * exp(-l * 12.4), 1e6) and proche(2e6 - 0.1e6 * 12.4, 7.6e5) and proche(2e6 * exp(l * 12.4), 4e6) and proche(1.6e6 / 2, 8e5)
@check("nuc-5-04")
def _():
    va = 3e8 * sqrt(2 * 4.85 / (M_A * 931.5))
    return proche(va, 1.53e7) and proche(M_A * va / M_RN, 2.76e5) and proche(3e8 * sqrt(4.85 / (M_A * 931.5)), 1.08e7)
@check("nuc-5-05")
def _(): return 55 + 1 == 56 and (137 - 4, 55 - 2) == (133, 53)
