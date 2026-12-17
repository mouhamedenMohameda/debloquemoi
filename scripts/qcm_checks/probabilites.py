"""Contrôles : Probabilités (src/data/bac-blanc/probabilites.ts)."""
from fractions import Fraction as F
from math import comb, exp, isclose, sqrt
from commun import check, cours

cours("proba-1-05", "proba-3-03", "proba-3-04")
d = lambda s: F(s)

@check("proba-1-01")
def _(): return d("0.3") + d("0.5") - d("0.1") == d("0.7")
@check("proba-1-02")
def _(): return d("0.1") / d("0.4") == d("0.25")
@check("proba-1-03")
def _(): return d("0.3") * d("0.6") == d("0.18")
@check("proba-1-04")
def _(): return comb(6, 2) == 15
@check("proba-2-01")
def _(): return d("0.6")*d("0.5") + d("0.4")*d("0.2") == d("0.38")
@check("proba-2-02")
def _(): return d("0.3") / d("0.38") == F(15, 19)
@check("proba-2-03")
def _():
    # simulation exacte : somme des probas de tous les mots à 2 succès
    from itertools import product
    tot = sum(F(1, 5)**w.count(1) * F(4, 5)**w.count(0) for w in product([0, 1], repeat=5) if w.count(1) == 2)
    return tot == comb(5, 2) * F(1, 5)**2 * F(4, 5)**3
@check("proba-2-04")
def _(): return 1 - d("0.9")**4 == 1 - (1 - d("0.1"))**4
@check("proba-2-05")
def _(): return 0*d("0.5") + 1*d("0.3") + 2*d("0.2") == d("0.7")
@check("proba-3-01")
def _(): return F(comb(4, 2), comb(6, 2)) == F(2, 5) == F(4, 6)*F(3, 5)
@check("proba-3-02")
def _():
    loi = {k: F(comb(2, k)*comb(4, 2 - k), comb(6, 2)) for k in range(3)}
    return sum(loi.values()) == 1 and sum(k*p for k, p in loi.items()) == F(2, 3)
@check("proba-3-05")
def _(): return sum(comb(10, k)*F(1, 10)**k*F(9, 10)**(10 - k) for k in range(1, 11)) == 1 - F(9, 10)**10 and 10*F(1, 10) == 1
@check("proba-4-01")
def _(): return d("0.25")*d("0.4") == d("0.1")
@check("proba-4-02")
def _(): return d("0.55") - d("0.25")*(1 - d("0.4")) == d("0.4")
@check("proba-4-03")
def _(): return d("0.08") + d("0.1") - d("0.08")*d("0.8") == d("0.116")
@check("proba-4-04")
def _(): return d("0.21")*d("0.96") + d("0.79")*d("0.02") == d("0.2174")
@check("proba-4-05")
def _(): return d("0.45") + d("0.4")*d("0.25") == d("0.55")
@check("proba-5-01")
def _():
    pab = d("0.48")*d("0.23"); pb = pab + d("0.52")*d("0.41")
    return pb == d("0.3236") and pab/pb == F(276, 809) and isclose(float(pab/pb), 0.341, abs_tol=5e-4)
@check("proba-5-02")
def _(): return 1 - sum(comb(10, k)*F(1, 10)**k*F(9, 10)**(10 - k) for k in range(1, 11)) == F(9, 10)**10
@check("proba-5-03")
def _():
    # densité 0,1 e^{-0,1 t} intégrée numériquement de 0 à 30
    n = 30000; h = 30/n
    return isclose(sum(0.1*exp(-0.1*(i + 0.5)*h)*h for i in range(n)), 1 - exp(-3), rel_tol=1e-6)
@check("proba-5-04")
def _(): return isclose(exp(-3)/exp(-1), exp(-2))
@check("proba-5-05")
def _(): return isclose(0.21 - 1/sqrt(1600), 0.185) and isclose(0.21 + 1/sqrt(1600), 0.235)
