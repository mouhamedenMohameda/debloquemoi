"""Contrôles : Suites numériques (src/data/bac-blanc/suites.ts)."""
from sympy import E, Rational, exp, factorial, integrate, limit, ln, log, oo, simplify, sqrt, symbols, summation
from commun import check, cours

n, k = symbols("n k", integer=True, nonnegative=True)
t, x = symbols("t x", real=True)

def nul(e): return simplify(e) == 0

cours("suites-1-05", "suites-2-01", "suites-2-03", "suites-2-04", "suites-2-05", "suites-3-04")

@check("suites-1-01")
def _(): return 3 + 10*(-2) == -17
@check("suites-1-02")
def _():
    u = [5]
    for _ in range(6): u.append(u[-1]*Rational(1, 2))
    return all(u[i] == 5*Rational(1, 2)**i for i in range(7))
@check("suites-1-03")
def _(): return sum(range(1, 101)) == 5050
@check("suites-1-04")
def _(): return limit(Rational(2, 3)**n, n, oo) == 0
@check("suites-2-02")
def _():
    q, u0 = Rational(3, 7), 5
    return all(sum(u0*q**i for i in range(m + 1)) == u0*(1 - q**(m + 1))/(1 - q) for m in range(8))
@check("suites-3-01")
def _():
    u = [Rational(6)]
    for _ in range(8): u.append(u[-1]/2 + 1)
    return all(u[i] == 2 + 4*Rational(1, 2)**i for i in range(9))
@check("suites-3-02")
def _(): return nul(((n + 1)**2 - 10*(n + 1)) - (n**2 - 10*n) - (2*n - 9))
@check("suites-3-03")
def _(): return limit((3**n - 2**n)/(3**n + 2**n), n, oo) == 1
@check("suites-3-05")
def _(): return all(sum(3**i for i in range(m + 1)) == (3**(m + 1) - 1)//2 for m in range(10))
U = lambda m: Rational(2, 3)**m
@check("suites-4-01")
def _(): return nul(log(U(2)) - 2*(log(2) - log(3)))
@check("suites-4-02")
def _(): return all(U(m + 1) - U(m) == -Rational(1, 3)*U(m) for m in range(10))
@check("suites-4-03")
def _(): return all(nul(sum(log(U(i)) for i in range(m + 1)) - log(Rational(2, 3))*m*(m + 1)/2) for m in range(6))
@check("suites-4-04")
def _(): return all(sum(i + 2 for i in range(m + 1)) == (m + 1)*(m + 4)//2 for m in range(20)) and nul(log(exp(n/2 + 1)**2) - (n + 2))
@check("suites-4-05")
def _(): return nul(exp(Rational(2021, 2) + 1)*exp(Rational(2022, 2) + 1)*exp(Rational(2023, 2) + 1) - exp(3036))
I = lambda m: integrate((1 + t)**m*exp(-t), (t, -1, 0))
@check("suites-5-01")
def _(): return nul(I(1) - (E - 2)) and nul(I(2) - (2*E - 5)) and all(nul(I(m + 1) - ((m + 1)*I(m) - 1)) for m in range(1, 5))
@check("suites-5-02")
def _():
    return all(nul(I(m)/factorial(m) - (E - sum(Rational(1, factorial(j)) for j in range(m + 1)))) for m in range(1, 5)) \
        and limit(summation(1/factorial(k), (k, 0, n)), n, oo) == E
u = lambda m: integrate(exp(-m*x)/(1 + exp(-x)), (x, 0, 1))
@check("suites-5-03")
def _(): return abs(float(u(0)) - float(ln((1 + E)/2))) < 1e-12
@check("suites-5-04")
def _(): return abs(float(u(1)) - float(1 - ln((1 + E)/2))) < 1e-12
@check("suites-5-05")
def _():
    rel = all(abs(float(u(m + 1) + u(m)) - float((1 - exp(-m))/m)) < 1e-12 for m in range(1, 4))
    return rel and abs(float(u(2)) - float(ln((1 + E)/2) - 1/E)) < 1e-12
