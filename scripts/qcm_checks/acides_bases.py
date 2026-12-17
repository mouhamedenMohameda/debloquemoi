"""Contrôles : Acides, bases et pH (src/data/bac-blanc/acides-bases.ts)."""
from math import log10
from commun import check, cours, proche

cours("ph-1-01", "ph-1-03", "ph-1-04", "ph-1-05", "ph-3-03", "ph-3-04")

def pka_faible(C, pH):
    h = 10 ** -pH
    return -log10(h * h / (C - h))

@check("ph-1-02")
def _(): return proche(-log10(1e-3), 3)
@check("ph-2-01")
def _(): return proche(0.1 * 12 / 20, 0.06)
@check("ph-2-02")
def _(): return 3.4 > -log10(1e-2)
@check("ph-2-03")
def _(): return proche(pka_faible(1e-2, 3.4), 4.8)
@check("ph-2-04")
def _(): return proche(-log10(1e-3 * 10 / 20), 3.3)
@check("ph-2-05")
def _(): VB = 30 / 3; VA = 2 * VB; return (VA, VB) == (20, 10) and proche(0.1 * VB, 0.1 * VA / 2)
@check("ph-3-01")
def _(): return proche(14 + log10(1e-3), 11)
@check("ph-3-02")
def _(): return proche(10 ** -3.65, 2.24e-4)
@check("ph-3-05")
def _(): return proche(4.2 + log10(2), 4.5)
@check("ph-4-01")
def _():
    C = 1e-3
    fort_a, fort_b = -log10(C), 14 + log10(C)
    restants = sorted(set([3, 10.81, 11, 7, 3.65]) - {fort_a, fort_b, 7})
    return restants == [3.65, 10.81] and 7 < 10.81 < fort_b
@check("ph-4-02")
def _(): return proche(pka_faible(1e-3, 3.65), 4.2)
@check("ph-4-03")
def _(): C, VC = 1e-3, 10; VB = C * VC / C; return VB == VC
@check("ph-4-04")
def _(): VB = 1e-3 * 10 / 2 / 1e-3; return VB == 5
@check("ph-4-05")
def _(): return proche(-log10(0.1), 1) and -log10(0.05) < 2.55
@check("ph-5-01")
def _(): return proche(40 * 0.1 * 10 / 10, 4)
@check("ph-5-02")
def _(): M = 0.450 / (1.5e-2 * 0.5); return proche(M, 60) and round((M - 46) / 14) == 1
@check("ph-5-03")
def _(): return proche(3.3 + log10(1.5e-2 * 10 ** 3.3 - 1), 4.8)
@check("ph-5-04")
def _(): return proche(1e-6 / 10 ** -4.9, 7.9e-2)
@check("ph-5-05")
def _():
    VbE = 8e-2 * 100 / 0.2
    Cp = 8e-2 * 0.1 / ((100 + VbE) / 1000)
    pH = (4.9 + 14 + log10(Cp)) / 2
    return VbE == 40 and proche(pH, 8.8) and not (6 <= pH <= 7.6)
