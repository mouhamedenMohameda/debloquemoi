"""Contrôles : Équations différentielles (src/data/bac-blanc/equations-differentielles.ts)."""
from sympy import Function, Rational, cos, diff, dsolve, E, exp, integrate, ln, simplify, sin, solve, sqrt, symbols, Eq
from commun import check, cours

x, t, A, B, C = symbols("x t A B C", real=True)
y = Function("y")
def nul(e): return simplify(e) == 0
def est_sol(f, eq):  # eq : fonction de (f, f', f'')
    return nul(eq(f, diff(f, x), diff(f, x, 2)))

cours("ed-1-03", "ed-2-05")

@check("ed-1-01")
def _(): return est_sol(C*exp(3*x), lambda f, d1, d2: d1 - 3*f) and not est_sol(exp(3*x) + 1, lambda f, d1, d2: d1 - 3*f)
@check("ed-1-02")
def _(): return est_sol(C*exp(2*x) + 3, lambda f, d1, d2: d1 - (2*f - 6))
@check("ed-1-04")
def _(): return est_sol((A*x + B)*exp(2*x), lambda f, d1, d2: d2 - 4*d1 + 4*f)
@check("ed-1-05")
def _(): return est_sol(A*cos(2*x) + B*sin(2*x), lambda f, d1, d2: d2 + 4*f) and not est_sol(cos(4*x), lambda f, d1, d2: d2 + 4*f)
@check("ed-2-01")
def _(): return est_sol(A*exp(x) + B*exp(2*x), lambda f, d1, d2: d2 - 3*d1 + 2*f)
@check("ed-2-02")
def _(): return est_sol(exp(-x)*(A*cos(2*x) + B*sin(2*x)), lambda f, d1, d2: d2 + 2*d1 + 5*f)
@check("ed-2-03")
def _(): return solve(Eq((C*exp(-2*x)).subs(x, 0), 5), C) == [5]
@check("ed-2-04")
def _():
    f = A*exp(x) + B*exp(3*x)
    return solve([f.subs(x, 0), diff(f, x).subs(x, 0) - 2], [A, B]) == {A: -1, B: 1}
@check("ed-3-01")
def _(): return est_sol(A*exp(-Rational(2, 5)*x), lambda f, d1, d2: d1 + Rational(2, 5)*f)
@check("ed-3-02")
def _():
    sol = solve(Eq(2*exp(-Rational(2, 5)*t), Rational(1, 10)), t)
    return len(sol) == 1 and nul(sol[0] - Rational(5, 2)*ln(20))  # Q décroissante : Q ≤ 0,1 après ce t
@check("ed-3-03")
def _(): return est_sol((A*x + B)*exp(-x), lambda f, d1, d2: d2 + 2*d1 + f)
@check("ed-3-04")
def _(): return nul(diff((A*x + B)*exp(2*x), x) - (2*A*x + A + 2*B)*exp(2*x))
@check("ed-3-05")
def _(): f = (3 - x)*exp(x); return nul(diff(f, x) - f + exp(x))
@check("ed-4-01")
def _():
    s = dsolve(Eq(y(t).diff(t) + Rational(2, 5)*y(t), 0), y(t), ics={y(0): 2}).rhs
    return nul(s.subs(t, 5) - 2*exp(-2)) and abs(float(2*exp(-2)) - 0.27) < 0.005
@check("ed-4-02")
def _(): return abs(float(Rational(5, 2)*ln(20)) - 7.49) < 0.005 and abs(float(2*exp(-Rational(2, 5)*Rational(5, 2)*ln(20))) - 0.1) < 1e-12
@check("ed-4-03")
def _(): return est_sol((A*x + B)*exp(-x), lambda f, d1, d2: d2 + 2*d1 + f)
@check("ed-4-04")
def _(): h = -(x + 1)*exp(-x); return est_sol(h, lambda f, d1, d2: d2 + 2*d1 + f) and h.subs(x, 0) == -1 and nul(h.subs(x, -1))
@check("ed-4-05")
def _():
    h = (x - 1)*exp(2*x)
    return est_sol(h, lambda f, d1, d2: d2 - 4*d1 + 4*f) and h.subs(x, 0) == -1 and diff(h, x).subs(x, 0) == -1
@check("ed-5-01")
def _(): return est_sol(A*exp(2*x) + B*exp(4*x), lambda f, d1, d2: d2 - 6*d1 + 8*f)
@check("ed-5-02")
def _():
    f = exp(4*x) - 2*exp(2*x)
    return est_sol(f, lambda f, d1, d2: d2 - 6*d1 + 8*f) and f.subs(x, 0) == -1 and diff(f, x).subs(x, 0) == 0
@check("ed-5-03")
def _(): return est_sol(x*exp(x), lambda f, d1, d2: d2 - 2*d1 + f)
@check("ed-5-04")
def _(): return nul(integrate((3 - x)*exp(x), (x, 0, 3)) - (E**3 - 4))
@check("ed-5-05")
def _():
    g = lambda v: exp(4*v) - 2*exp(2*v)
    ginv = lambda u: ln(1 - sqrt(1 + u))/2
    return all(abs(float(g(ginv(u)) - u)) < 1e-12 and float(ginv(u)) <= 0 for u in [Rational(-9, 10), Rational(-1, 2), Rational(-1, 10)])
