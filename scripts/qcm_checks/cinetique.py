"""Contrôles : Cinétique chimique (src/data/bac-blanc/cinetique.ts)."""
from fractions import Fraction as F
from commun import check, cours, proche

cours("cin-1-02", "cin-1-03", "cin-1-04", "cin-1-05", "cin-3-02", "cin-4-05")

# S2O8(2-) + 2 I(-) -> 2 SO4(2-) + I2
def xmax(n_s2o8, n_i):
    return min(n_s2o8, n_i / 2)

def pente(a, b):
    (t1, y1), (t2, y2) = a, b
    return (y2 - y1) / (t2 - t1)

@check("cin-1-01")
def _(): return proche(0.6 / 0.8, 0.75)
@check("cin-2-01")
def _(): return xmax(8, 12) == 6 and 12 / 2 < 8
@check("cin-2-02")
def _(): return proche(pente((10, 2.25e-2), (50, 4.25e-2)), 5e-4)
@check("cin-2-03")
def _(): return proche(0.1 * 5e-4, 5e-5)
@check("cin-2-04")
def _(): C1, V1 = F(1), F(1); return C1 * V1 / (2 * V1) == F(1, 2)
@check("cin-2-05")
def _(): return proche(2 * 1.5e-5, 3e-5)
@check("cin-3-01")
def _(): return proche(xmax(5e-5, 5e-3), 5e-5)
@check("cin-3-03")
def _():
    mesures = {20: 2.25, 30: 3, 40: 3.75, 155: 5.93}
    return [t for t, c in mesures.items() if proche(c, 6 / 2)] == [30]
@check("cin-3-04")
def _(): return proche(2 * 5e-3, 1e-2)
@check("cin-3-05")
def _(): return proche(2 * 1.5e-2 * 400 / 500, 2.4e-2)
@check("cin-4-01")
def _(): return proche(2 * 20e-3, 4e-2)
@check("cin-4-02")
def _(): return proche(pente((0, 5e-3), (40, 20e-3)), 3.75e-4)
@check("cin-4-03")
def _(): return proche(2 * 0.040 * 3.75e-4, 3e-5)
@check("cin-4-04")
def _(): x = xmax(0.2 * 0.040, 0.2 * 0.060); return proche(x, 6e-3) and proche(x / 0.1 / 2, 3e-2)
@check("cin-5-01")
def _(): return proche(xmax(5e-5, 5e-3), 50e-6)
@check("cin-5-02")
def _(): return proche(pente((0, 15e-6), (33, 60e-6)), 1.36e-6)
@check("cin-5-03")
def _(): return proche(2 * pente((0, 15e-6), (33, 60e-6)), 2.73e-6)
@check("cin-5-04")
def _(): vv = pente((0, 1.5e-3), (45, 6e-3)); return proche(vv, 1e-4) and proche(vv * 0.9, 9e-5)
@check("cin-5-05")
def _(): return proche(1.5e-2 * 0.4 / 0.9 - 5e-3, 1.67e-3)
