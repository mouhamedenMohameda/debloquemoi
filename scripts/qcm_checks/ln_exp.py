"""Contrôles : Fonctions ln et exp (src/data/bac-blanc/ln-exp.ts)."""
from sympy import (E, Rational, diff, exp, integrate, limit, ln, oo, simplify, solve, solveset,
                   sqrt, symbols, S, Interval, Abs)
from commun import check, cours

x = symbols("x", real=True)
t = symbols("t", positive=True)

def nul(e): return simplify(e) == 0

cours("lnexp-1-02", "lnexp-2-01", "lnexp-2-05")

@check("lnexp-1-01")
def _(): return nul(ln(E**2 * sqrt(E)) - Rational(5, 2))
@check("lnexp-1-03")
def _(): return nul(diff(ln(x**2 + 1), x) - 2*x/(x**2 + 1))
@check("lnexp-1-04")
def _(): return limit(ln(x)/x, x, oo) == 0
@check("lnexp-1-05")
def _(): return nul(diff(exp(-2*x), x) + 2*exp(-2*x))
@check("lnexp-2-02")
def _():
    sols = [s for s in solve(ln(x - 1) + ln(x + 1) - ln(3), x)]
    return sols == [2] and nul(ln(1) + ln(3) - ln(3))
@check("lnexp-2-03")
def _():
    return solveset(exp(2*x) - 3*exp(x) + 2 < 0, x, S.Reals) == Interval.open(0, ln(2))
@check("lnexp-2-04")
def _(): return limit(x*exp(x), x, -oo) == 0
@check("lnexp-3-01")
def _(): return set(solve(ln(x**2) - 2, x)) == {E, -E}
F1 = 1 - (x + 2)*exp(-x)
@check("lnexp-3-02")
def _(): return nul(diff(F1, x) - (x + 1)*exp(-x)) and nul(F1.subs(x, -1) - (1 - E))
@check("lnexp-3-03")
def _(): return set(solve(2*exp(2*x) - 6, x)) == {ln(3)/2}
@check("lnexp-3-04")
def _(): return nul(integrate(ln(x), (x, 1, E)) - 1)
@check("lnexp-3-05")
def _(): return nul(diff(ln(x)/x, x) - (1 - ln(x))/x**2)
@check("lnexp-4-01")
def _(): return limit(F1, x, oo) == 1
@check("lnexp-4-02")
def _(): return nul(diff(F1, x) - (x + 1)*exp(-x))
@check("lnexp-4-03")
def _():
    return nul(integrate(x*exp(-x), (x, 0, 1)) - (1 - 2/E)) and nul(integrate(1 - F1, (x, 0, 1)) - (3 - 4/E))
F2 = exp(3*x) - 3*exp(x)
@check("lnexp-4-04")
def _(): return solve(diff(F2, x), x) == [0] and F2.subs(x, 0) == -2 and nul(F2.subs(x, ln(3)/2))
@check("lnexp-4-05")
def _(): return F2.subs(x, 0) == -2 and limit(F2, x, oo) == oo and all(diff(F2, x).subs(x, v) > 0 for v in [0.1, 1, 5])
F3 = (1 + ln(x + 1))/(x + 1)
@check("lnexp-5-01")
def _(): return nul(diff(F3, x) + ln(x + 1)/(x + 1)**2)
@check("lnexp-5-02")
def _():
    a = integrate(F3, (x, 0, 1))
    return nul(a - (ln(2) + ln(2)**2/2))
F4 = (1 + ln(2*x + 2))/(2*(x + 1))
@check("lnexp-5-03")
def _():
    x0 = sqrt(E)/2 - 1
    d2 = diff(F4, x, 2)
    return (nul(d2.subs(x, x0)) and nul(F4.subs(x, x0) - 3/(2*sqrt(E)))
            and nul(diff(F4, x).subs(x, x0) + 1/E)
            and d2.subs(x, x0 - 0.1) * d2.subs(x, x0 + 0.1) < 0
            and nul(diff(F4, x).subs(x, -Rational(1, 2))) and nul(F4.subs(x, -Rational(1, 2)) - 1))
F5 = (x**2 + 1)*exp(-x)
@check("lnexp-5-04")
def _(): return nul(diff(F5, x) + (x - 1)**2*exp(-x))
@check("lnexp-5-05")
def _(): return nul(diff(-(x**2 + 2*x + 3)*exp(-x), x) - F5)
