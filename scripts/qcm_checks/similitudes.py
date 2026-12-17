"""Contrôles : Similitudes (src/data/bac-blanc/similitudes.ts)."""
from sympy import I, Abs, arg, conjugate, pi, Rational, simplify, sqrt, symbols, nsimplify, expand
from commun import check, cours

z = symbols("z")
def nul(e): return simplify(expand(e)) == 0
def rapport_angle(a): return simplify(Abs(a)), simplify(arg(a))
def centre(a, b): return simplify(b/(1 - a))

cours("sim-1-04", "sim-3-04")

@check("sim-1-01")
def _(): return rapport_angle(1 + I) == (sqrt(2), pi/4)
@check("sim-1-02")
def _(): f = lambda w: I*w + 1 + I; return nul(f(I) - I) and nul(f(z) - (I + I*(z - I)))
@check("sim-1-03")
def _(): return rapport_angle(-3) == (3, pi)
@check("sim-1-05")
def _(): return 2*Rational(3, 2) == 3 and pi/3 + pi/6 == pi/2
@check("sim-2-01")
def _(): return nul(centre(2*I, 2) - (Rational(2, 5) + Rational(4, 5)*I))
@check("sim-2-02")
def _(): return nul((0 - 2)/((1 + I) - 0) - (-1 + I))
@check("sim-2-03")
def _(): return Rational(1, 2)**3 == Rational(1, 8) and simplify(3*(-2*pi/3) + 2*pi) == 0
@check("sim-2-04")
def _():
    a, b = symbols("a b", real=True); w = a + I*b
    g = lambda u: conjugate(u) + 1 + I
    return nul(g(g(w)) - (w + 2))
@check("sim-2-05")
def _(): return nul((2*0 + 1*2 + 2*2*I)/5 - (Rational(2, 5) + Rational(4, 5)*I))
@check("sim-3-01")
def _(): return nul(centre(1 + I, -I) - 1)
@check("sim-3-02")
def _(): h = lambda w: 2*w - 2; return h(2) == 2 and nul(h(z) - (2 + 2*(z - 2)))
@check("sim-3-03")
def _(): r = lambda w: I*w + 2; h = lambda w: 2*w - 2; return nul(h(r(z)) - (2*I*z + 2)) and nul(r(h(z)) - (2*I*z - 2*I + 2))
@check("sim-3-05")
def _(): return simplify(arg((2 - (1 + I))/((1 + I) - 0))) == -pi/2
@check("sim-4-01")
def _():
    a = simplify((1 - (1 + I))/(I - (1 + I)))
    r = lambda w: a*(w - (1 + I)) + 1 + I
    return a == I and nul(r(z) - (I*z + 2)) and nul(r(I) - 1)
@check("sim-4-02")
def _(): return rapport_angle(2*I) == (2, pi/2)
@check("sim-4-03")
def _():
    a = simplify((2 - (1 + I))/((1 + I) - 0)); b = 1 + I  # R(0) = 1 + i
    return a == -I and nul(centre(a, b) - 1) and nul(a*(1 + I) + b - 2)
@check("sim-4-04")
def _(): a = simplify((0 - 2)/((1 + I) - 0)); return rapport_angle(a) == (sqrt(2), 3*pi/4)
@check("sim-4-05")
def _():
    # hexagone de l'annale : A=0, B=1, D=1+i√3, O milieu de [AD], I, J milieux de [OD], [OE]
    zA, zB, zD = 0, 1, 1 + I*sqrt(3); zO = zD/2; zE = 2*zO - zB
    zI, zJ = (zO + zD)/2, (zO + zE)/2
    return nul((zJ - zI) - Rational(-1, 2)*(zB - zA))
@check("sim-5-01")
def _(): S = lambda w: 2*I*w + 2; return nul(S(1 + I) - 2*I) and nul(S(I))
@check("sim-5-02")
def _(): return nul(centre(2*I, 2) - (2*0 + 1*2 + 2*2*I)/5)
@check("sim-5-03")
def _(): g = lambda w: conjugate(w) + 1 + I; return nul(g(0) - (1 + I)) and nul(g(1 + I) - 2)
@check("sim-5-04")
def _():
    a, b = symbols("a b", real=True)
    g = lambda u: conjugate(u) + 1 + I
    # g = translation de vecteur 1 ∘ symétrie d'axe y = 1/2 : z ↦ conj(z) + i, puis + 1
    s = lambda u: conjugate(u) + I
    return nul(g(a + I*b) - (s(a + I*b) + 1)) and nul(s(a + I*Rational(1, 2)) - (a + I*Rational(1, 2)))
@check("sim-5-05")
def _(): return 20062023 == 3*6687341 and Rational(1, 8)**1 == Rational(1, 2)**3
