"""Contrôles : Limites, continuité et dérivabilité (src/data/bac-blanc/limites.ts)."""
from sympy import Abs, Poly, Rational, atan, diff, exp, expand, limit, oo, pi, real_roots, simplify, sin, sqrt, symbols
from commun import check, cours

x = symbols("x", real=True)
n = symbols("n", integer=True, nonnegative=True)

cours("lim-1-03", "lim-1-05")

# Tableau de bac-d-2019-sc : (valeur de départ, valeur d'arrivée) par intervalle de stricte monotonie.
TABLEAU = [(-2, 3), (3, -1), (-1, -oo), (-3, 2)]
def solutions(v):
    return sum(1 for a, b in TABLEAU if min(a, b) < v < max(a, b))

# Exemple qui vérifie f(4 - x) + f(x) = 8 et lim +oo = 5.
g = 4 + 2*atan(x - 2)/pi

@check("lim-1-01")
def _(): return limit((2*x**2 - x + 1)/(x**2 + 3), x, oo) == 2
@check("lim-1-02")
def _(): return limit(1/(x - 1), x, 1, "+") == oo
@check("lim-1-04")
def _(): a, fa, fpa = 2, 3, -1; return expand(fpa*(x - a) + fa) == -x + 5
@check("lim-2-01")
def _(): return limit(sqrt(x**2 + x) - x, x, oo) == Rational(1, 2)
@check("lim-2-02")
def _(): return limit(sin(3*x)/x, x, 0) == 3
@check("lim-2-03")
def _():
    f = x + 1 + 2/(x - 1)
    return limit(f, x, 1, "+") == oo and limit(f - (x + 1), x, oo) == 0 and limit(f - (x + 1), x, -oo) == 0
@check("lim-2-04")
def _(): return limit(sqrt(x)/x, x, 0, "+") == oo and limit(sqrt(x), x, 0, "+") == 0
@check("lim-2-05")
def _():
    f = x**3 + 4*x + 1
    roots = real_roots(Poly(f, x))
    return len(roots) == 1 and -1 < roots[0].evalf() < 0
@check("lim-3-01")
def _(): return limit(x - sqrt(x), x, oo) == oo
@check("lim-3-02")
def _(): return limit(Abs(x)/x, x, 0, "+") == 1 and limit(Abs(x)/x, x, 0, "-") == -1
@check("lim-3-03")
def _(): return limit((x**2 - 1)/(x - 1), x, 1) == 2
@check("lim-3-04")
def _():
    f = x**2 - 3*x
    return f.subs(x, 1) == -2 and diff(f, x).subs(x, 1) == -1 and expand(diff(f, x).subs(x, 1)*(x - 1) + f.subs(x, 1)) == -x - 1
@check("lim-3-05")
def _(): return simplify(g.subs(x, 4 - x) + g - 8) == 0 and g.subs(x, 2) == 4
@check("lim-4-01")
def _(): return solutions(0) == 3
@check("lim-4-02")
def _(): return solutions(-2) == 2
@check("lim-4-03")
def _(): f = x - 2 + 1/x; return limit(f/x, x, oo) == 1
@check("lim-4-04")
def _(): return limit(g, x, oo) == 5 and limit(g, x, -oo) == 3
@check("lim-4-05")
def _():
    # La dérivée d'une fonction à centre de symétrie vérifie f'(4 - x) = f'(x) : même signe des deux côtés.
    gp = diff(g, x)
    return simplify(gp.subs(x, 4 - x) - gp) == 0 and all(gp.subs(x, t) > 0 for t in (-10, 0, 2, 5))
@check("lim-5-01")
def _(): fn = x**3 + 2*(n + 2)*x + 1; return fn.subs(x, 0) == 1 and expand(fn - fn.subs(n, 0)) == 2*n*x
@check("lim-5-02")
def _(): fn = x**3 + 2*(n + 2)*x + 1; return expand(fn.subs(n, n + 1) - fn) == 2*x
@check("lim-5-03")
def _(): fn = x**3 + 2*(n + 2)*x + 1; return expand(fn.subs(x, -1)) == -2*n - 4
@check("lim-5-04")
def _():
    xp = symbols("xp", positive=True)
    return limit((xp + 1)*exp(-1/xp)/xp, xp, 0, "+") == 0 and limit((xp + 1)*exp(-1/xp), xp, 0, "+") == 0
@check("lim-5-05")
def _():
    xp = symbols("xp", positive=True)
    return limit((xp + 1)*exp(-1/xp) - xp, xp, oo) == 0
