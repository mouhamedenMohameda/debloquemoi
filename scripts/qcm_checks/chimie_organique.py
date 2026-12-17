"""Contrôles : Chimie organique (src/data/bac-blanc/chimie-organique.ts)."""
from commun import check, cours, proche

cours("org-1-01", "org-1-02", "org-1-03", "org-1-04", "org-1-05", "org-2-01", "org-2-04",
      "org-3-01", "org-3-02", "org-3-03", "org-5-03")

def M(c, h, o): return 12 * c + h + 16 * o

def equilibre(n0, nE):
    return {"acide": n0 - nE, "alcool": n0 - nE, "ester": nE, "eau": nE}

def K(n0, nE):
    e = equilibre(n0, nE)
    return e["ester"] * e["eau"] / (e["acide"] * e["alcool"])

def pente(a, b):
    (t1, y1), (t2, y2) = a, b
    return (y2 - y1) / (t2 - t1)

@check("org-2-02")
def _(): return proche(K(0.5, 0.3), 2.25)
@check("org-2-03")
def _(): return proche(0.3 / 0.5, 0.6)
@check("org-2-05")
def _(): return M(3, 8, 1) == 60
@check("org-3-04")
def _(): n = (60 - 46) / 14; return n == 1 and M(2, 4, 2) == 60
@check("org-3-05")
def _(): return 4 - 3 == 1 and M(4, 8, 2) == M(1, 2, 2) + M(3, 8, 1) - M(0, 2, 1)
@check("org-4-01")
def _(): return proche(0.3 / 0.5, 0.6)
@check("org-4-02")
def _(): return proche(pente((0, 0), (1, 0.3)), 0.3)
@check("org-4-03")
def _(): return M(2, 4, 2) == M(3, 8, 1)
@check("org-4-04")
def _(): n0 = 2 * 0.025; return proche(n0 - 2 * 0.010, 0.03)
@check("org-4-05")
def _(): return proche(-2 * pente((0, 15e-3), (40, 7e-3)), 4e-4)
@check("org-5-01")
def _(): e = equilibre(0.5, 0.3); return proche(e["acide"], 0.2) and proche(e["eau"], 0.3)
@check("org-5-02")
def _(): return proche(pente((0, 0.175), (6.5, 0.35)), 2.7e-2)
@check("org-5-04")
def _(): return proche(0.3 / 0.9, 0.33)
@check("org-5-05")
def _(): return (60 - 32) / 14 == 2 and M(2, 4, 2) == M(3, 8, 1)
