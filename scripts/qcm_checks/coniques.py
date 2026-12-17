"""Contrôles : Coniques (src/data/bac-blanc/coniques.ts)."""
from sympy import Rational, cos, diff, idiff, simplify, sin, sqrt, symbols, solve, Eq
from commun import check, cours

x, y, t = symbols("x y t", real=True)
def nul(e): return simplify(e) == 0

cours("con-1-05")

def ellipse(a2, b2):  # a2 > b2 sous x²
    c = sqrt(a2 - b2); return c, c/sqrt(a2)

@check("con-1-01")
def _(): return ellipse(25, 9)[0] == 4
@check("con-1-02")
def _(): return ellipse(25, 9)[1] == Rational(4, 5)
@check("con-1-03")
def _():
    # foyer (1;0), directrice x = -1 : MF² = d² redonne y² = 4x
    return nul(((x - 1)**2 + y**2 - (x + 1)**2) - (y**2 - 4*x))
@check("con-1-04")
def _():
    # y = 3x/2 : x²/4 − y²/9 → 0 à l'infini (différence des carrés nulle)
    return nul(x**2/4 - (Rational(3, 2)*x)**2/9)
@check("con-2-01")
def _(): return sqrt(25 - 9) == 4  # grand axe sur (Oy)
@check("con-2-02")
def _(): return Rational(25, 4) == 25/ellipse(25, 9)[0]
@check("con-2-03")
def _(): return nul(((2 + 3*cos(t)) - 2)**2/9 + (4*sin(t))**2/16 - 1)
@check("con-2-04")
def _(): return nul(((x - 1)**2 + y**2 - x**2) - (y**2 - (2*x - 1)))
@check("con-2-05")
def _(): return idiff(y**2 - 2*x + 1, y, x).subs(y, -1) == -1
@check("con-3-01")
def _(): return sqrt(16 + 9) == 5
@check("con-3-02")
def _():
    e = (x - 2)**2/16 + y**2/25 - 1
    return all(nul(e.subs({x: px, y: py})) for px, py in [(2, 5), (2, -5), (6, 0), (-2, 0)])
@check("con-3-03")
def _(): return sqrt(2**2 - 1**2) == sqrt(3)
@check("con-3-04")
def _(): e = x**2/25 + y**2/9 - 1; return nul(e.subs({x: 5, y: 0})) and not nul(e.subs({x: 25, y: 0}))
@check("con-3-05")
def _(): sx = Rational(1, 2); return abs(sx - 1) == abs(sx - 0) and (sx - 1)**2 + 0 == sx**2
@check("con-4-01")
def _():
    c = sqrt(25 - 16)
    # somme des distances aux foyers = 2a = 10 en un sommet du petit axe (6;0)
    return c == 3 and nul(sqrt((6 - 2)**2 + 3**2) + sqrt((6 - 2)**2 + 3**2) - 10)
@check("con-4-02")
def _(): return sqrt(25 - 16)/5 == Rational(3, 5)
@check("con-4-03")
def _(): return sqrt(1 + 3)/1 == 2
@check("con-4-04")
def _(): c = sqrt(1 + 3); return 1 - 1/c == Rational(1, 2) and 1 + 1/c == Rational(3, 2)
@check("con-4-05")
def _(): return nul(((x - 1)**2 + y**2 - x**2) - (y**2 - 2*(x - Rational(1, 2))))
@check("con-5-01")
def _():
    e = (x - 2)**2/16 + y**2/25 - 1
    return nul(e.subs({x: 2, y: 5})) and nul(e.subs({x: -2, y: 0})) and sqrt(25 - 16) == 3  # foyer (2;-3)
@check("con-5-02")
def _(): return nul(((3*cos(t)))**2/9 + (4*sin(t))**2/16 - 1) and sqrt(16 - 9)/4 == sqrt(7)/4
@check("con-5-03")
def _():
    e = (x - 1)**2 - (y - 1)**2/3 - 1
    # |MA − MB| = 2a = 2 en un point de la courbe
    px = 3; py = solve(Eq(e.subs(x, px), 0), y)[0]
    MA = sqrt((px + 1)**2 + (py - 1)**2); MB = sqrt((px - 3)**2 + (py - 1)**2)
    return nul(e.subs({x: 0, y: 1})) and nul(abs(MA - MB) - 2)
@check("con-5-04")
def _():
    # la droite y = −x coupe la parabole en un seul point (double) : C
    return solve(Eq((-x)**2, 2*x - 1), x) == [1]
@check("con-5-05")
def _(): return nul(((x - 1)**2 - (sqrt(3)*(x - 1))**2/3))
