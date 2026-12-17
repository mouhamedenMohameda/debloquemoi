"""Contrôles : Primitives et intégrales (src/data/bac-blanc/integration.ts)."""
from sympy import E, Rational, diff, exp, integrate, limit, ln, log, oo, pi, simplify, sin, symbols
from commun import check, cours

x = symbols("x", positive=True)
n = symbols("n", integer=True, positive=True)
def nul(e): return simplify(e) == 0
def primitive(F, f): return nul(diff(F, x) - f)

cours("int-2-02", "int-2-04")

@check("int-1-01")
def _(): return primitive(exp(3*x)/3, exp(3*x))
@check("int-1-02")
def _(): return integrate(1/x, (x, 1, E)) == 1
@check("int-1-03")
def _(): return primitive(ln(x**2 + 1), 2*x/(x**2 + 1))
@check("int-1-04")
def _(): return Rational(6, 2) == 3
@check("int-1-05")
def _(): f = x**2; return nul(integrate(f, (x, 3, 1)) + integrate(f, (x, 1, 3)))
@check("int-2-01")
def _(): return nul(integrate(ln(x)/x, (x, 1, E)) - Rational(1, 2))
@check("int-2-03")
def _(): return nul(integrate(x*exp(-x), (x, 0, 1)) - (1 - 2/E))
@check("int-2-05")
def _(): return integrate(x**n, (x, 0, 1)) == 1/(n + 1)
@check("int-3-01")
def _(): return nul(-integrate(ln(x)*(ln(x) - 1), (x, 1, E)) - (3 - E))
@check("int-3-02")
def _(): return nul(integrate(ln(x), (x, 1, E)) - 1)
@check("int-3-03")
def _(): return integrate(sin(x), (x, 0, pi)) == 2
@check("int-3-04")
def _(): return primitive(x**2/2 - 3*x - Rational(3, 2)*ln(x)**2, x - 3 - 3*ln(x)/x)
@check("int-3-05")
def _(): return nul(integrate(2/(x*(x**2 - 1)), (x, 2, 3)) - log(Rational(32, 27)))
@check("int-4-01")
def _(): return nul(integrate(1 + 1/x + ln(x)/x, (x, 1, E)) - (E + Rational(1, 2)))
@check("int-4-02")
def _(): return nul(integrate(ln(x)**2, (x, 1, E)) - (E - 2))
@check("int-4-03")
def _(): return nul(integrate(x + x*exp(-x), (x, 0, 1)) - (Rational(3, 2) - 2/E))
@check("int-4-04")
def _():
    g = 2*x**2*ln(x) - x**2
    return nul(integrate(2*x**2*ln(x), (x, 1, 2)) - (Rational(16, 3)*ln(2) - Rational(14, 9))) \
        and nul(integrate(x - g, (x, 1, 2)) - (Rational(97, 18) - Rational(16, 3)*ln(2))) and float(Rational(97, 18) - Rational(16, 3)*ln(2)) > 0
@check("int-4-05")
def _():
    m = symbols("m", integer=True); return all(nul(integrate(2/(x - 1), (x, k, k + 1)) - 2*ln(Rational(k, k - 1))) for k in range(2, 6))
@check("int-5-01")
def _():
    f = x - 3 - 3*ln(x)/x
    return nul(-integrate(f, (x, 1, E)) - (3*E - 1 - E**2/2)) and float(f.subs(x, 2)) < 0
@check("int-5-02")
def _(): return integrate(x*exp(x), (x, 0, 1)) == 1
I = lambda k: (-1)**k*integrate(x**k*exp(x), (x, 0, 1))
@check("int-5-03")
def _(): return I(1) == -1 and nul(I(2) - (E - 2)) and all(nul(I(k + 1) - ((-1)**(k + 1)*E + (k + 1)*I(k))) for k in range(1, 5))
@check("int-5-04")
def _(): return nul(integrate(x**3*exp(x), (x, 0, 1)) - (6 - 2*E))
@check("int-5-05")
def _(): return limit(E/(n + 1), n, oo) == 0 and all(1/(k + 1) <= abs(float(I(k))) <= float(E)/(k + 1) for k in range(1, 8))
