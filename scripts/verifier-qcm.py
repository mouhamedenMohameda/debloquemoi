#!/usr/bin/env python3
"""Vérifie par le calcul la bonne réponse de chaque QCM du bac blanc.

Usage : python3 scripts/verifier-qcm.py   (demande sympy : pip install sympy)

Chaque identifiant de QCM a ici un contrôle qui recalcule le résultat
annoncé comme juste (et, quand c'est utile, que les pièges sont faux).
Les QCM de pure méthode ou de cours sans calcul sont marqués « cours » :
ceux-là se relisent à la main.
"""
import json, subprocess, sys
from math import gcd
from sympy import (I, sqrt, pi, exp, cos, sin, simplify, expand, symbols, arg,
                   Abs, isprime, factor, Poly, nsimplify, Rational, solve, re, im)

z, n = symbols("z n")
C = {}
def check(qid):
    def deco(f):
        C[qid] = f
        return f
    return deco
def eq(a, b):
    return simplify(expand(a - b)) == 0
COURS = "cours"

# ── Arithmétique ──────────────────────────────────────────────────────
def gcds(f, g, rng=range(-300, 300)):
    return {gcd(f(m), g(m)) for m in rng if (f(m), g(m)) != (0, 0)}
for qid in ["arith-1-02", "arith-1-03", "arith-1-04", "arith-1-05", "arith-1-07",
            "arith-2-02", "arith-2-03", "arith-2-04", "arith-2-05", "arith-2-06", "arith-2-08",
            "arith-3-06", "arith-3-08", "arith-4-05", "arith-5-02"]:
    C[qid] = lambda: COURS
@check("arith-1-01")
def _(): return -17 == 5 * (-4) + 3 and 0 <= 3 < 5
@check("arith-1-06")
def _(): return (2 * 1) % 4 == (2 * 3) % 4 and 1 % 4 != 3 % 4  # 2·1 ≡ 2·3 (mod 4) mais 1 ≢ 3
@check("arith-1-08")
def _(): return isprime(223) and 13 * 13 < 223 < 17 * 17 and all(223 % p for p in [2, 3, 5, 7, 11, 13])
@check("arith-2-01")
def _(): return pow(7, 4, 5) == 1 and pow(7, 2026, 5) == pow(7, 2026 % 4, 5)
@check("arith-2-07")
def _(): return [pow(3, k, 10) for k in range(1, 5)] == [3, 9, 7, 1] and pow(3, 2025, 10) == 3
@check("arith-3-01")
def _(): return [x for x in range(12) if (7 * x - 3) % 12 == 0] == [9]
@check("arith-3-02")
def _(): return 4 * 25 - 11 * 9 == 1 and 25 * 20 - 9 * 55 == 5
@check("arith-3-03")
def _(): return all(25 * (20 + 9 * k) - 9 * (55 + 25 * k) == 5 for k in range(-20, 20)) and 25 * 20 - 9 * (55 + 9) != 5
@check("arith-3-04")
def _(): return gcds(lambda m: m + 3, lambda m: 2 * m + 1) == {1, 5}
@check("arith-3-05")
def _(): return all(pow(2, 3 * k + 2, 7) == 4 for k in range(50))
@check("arith-3-07")
def _(): return all((gcd(m - 2, 2 * m - 1) == 3) == (m % 3 == 2) for m in range(3, 400))
@check("arith-4-01")
def _(): return 25 * 4 + 9 * (-11) == 1
@check("arith-4-02")
def _():
    sols = {(x, y) for x in range(-60, 100) for y in range(-200, 300) if 25 * x - 9 * y == 5}
    return sols == {(20 + 9 * k, 55 + 25 * k) for k in range(-20, 20) if -60 <= 20 + 9 * k < 100 and -200 <= 55 + 25 * k < 300}
@check("arith-4-03")
def _(): return {gcd(20 + 9 * k, 55 + 25 * k) for k in range(-50, 50)} == {1, 5}
@check("arith-4-04")
def _(): return all((gcd(20 + 9 * k, 55 + 25 * k) == 1) == (k % 5 != 0) for k in range(-100, 100))
@check("arith-4-06")
def _(): return eq(n*(n-2)*(n+3), n**3 + n**2 - 6*n) and eq((2*n-1)*(n+3), 2*n**2 + 5*n - 3)
@check("arith-4-07")
def _():
    m = 2020
    return gcd(m * (m - 2) * (m + 3), (2 * m - 1) * (m + 3)) == 2023
@check("arith-4-08")
def _():
    sols = {(x, y) for x in range(-60, 60) for y in range(-100, 100) if 11 * x + 9 * y == 19}
    return sols == {(-4 + 9 * k, 7 - 11 * k) for k in range(-20, 20) if -60 <= -4 + 9 * k < 60 and -100 <= 7 - 11 * k < 100}
@check("arith-5-01")
def _(): return all((25 * x * x - 9 * y * y) != 5 for x in range(-80, 80) for y in range(-140, 140))
@check("arith-5-03")
def _():
    for m in range(2, 300):
        p, q = m * (m - 2) * (m + 3), (2 * m - 1) * (m + 3)
        attendu = 3 * (m + 3) if (m + 1) % 3 == 0 else (m + 3)
        if gcd(p, q) != attendu: return False
    return True
@check("arith-5-04")
def _(): return all(((pow(2, m, 9) + 1) % 9 == 0) == (m % 6 == 3) for m in range(0, 200))
@check("arith-5-05")
def _():
    x, y = 5, -4
    ps = [Rational(x - 4, 9), Rational(2 * x - y - 8, 9), Rational(8 * x + 10 * y + 2, 9)]
    return 11 * x + 9 * y == 19 and all(0 <= p <= 1 for p in ps) and sum(ps) == 1
@check("arith-5-06")
def _():
    g = 0
    for m in range(2, 200): g = gcd(g, m**5 - m)
    return g == 30
@check("arith-5-07")
def _(): return all((gcd(m * m + 1, m + 1) == 2) == (m % 2 == 1) for m in range(0, 300)) and gcds(lambda m: m*m+1, lambda m: m+1, range(0, 300)) == {1, 2}
@check("arith-5-08")
def _(): return [x for x in range(6) if (x * x + x) % 6 == 0] == [0, 2, 3, 5]

# ── Nombres complexes ────────────────────────────────────────────────
@check("cplx-1-01")
def _(): return eq(re(expand((1 + 2*I)**2)), -3)
@check("cplx-1-02")
def _(): return Abs(-3 + 4*I) == 5
@check("cplx-1-03")
def _(): return eq(arg(-1 + I*sqrt(3)), 2*pi/3)
@check("cplx-1-04")
def _(): return COURS
@check("cplx-1-05")
def _(): return eq(expand(-2*exp(I*pi/3), complex=True), expand(2*exp(4*I*pi/3), complex=True))
@check("cplx-1-06")
def _(): return eq(expand((1 + I)**8), 16)
@check("cplx-1-07")
def _(): return COURS
@check("cplx-1-08")
def _(): return eq((3*I)**2, -9) and eq((-3*I)**2, -9)
@check("cplx-2-01")
def _(): return eq(expand((2 + I)*(1 + I)), 1 + 3*I) and eq(expand((1 - I)*(1 + I)), 2)
@check("cplx-2-02")
def _(): return COURS
@check("cplx-2-03")
def _(): return set(solve(z**2 - 2*z + 5, z)) == {1 + 2*I, 1 - 2*I}
for k in ["04", "05", "06", "07"]:
    C.setdefault(f"cplx-2-{k}", lambda: COURS)
@check("cplx-2-08")
def _(): return all((im(expand((1 + I)**m)) == 0) == (m % 4 == 0) for m in range(1, 40))
@check("cplx-3-01")
def _(): return eq(expand((3 + I)*(1 + 3*I)), 10*I) and eq(expand((1 - 3*I)*(1 + 3*I)), 10)
@check("cplx-3-02")
def _(): return eq(arg(1 - I*sqrt(3)), -pi/3)
@check("cplx-3-03")
def _(): return Abs(8 + 6*I) == 10 and eq(expand((3 + I)**2), 8 + 6*I)
@check("cplx-3-04")
def _(): return COURS
@check("cplx-3-05")
def _():
    a, b = -8 - 2*I, 19 + 8*I
    return eq(expand((z + I)*(z**2 + a*z + b)), z**3 - (8 + I)*z**2 + 21*z - 8 + 19*I)
@check("cplx-3-06")
def _(): return all((im(expand((1 - I)**m)) == 0) == (m % 4 == 0) for m in range(1, 40))
@check("cplx-3-07")
def _(): return eq(simplify((3 - I - 2*I) / (-1 + I - 2*I)), 3*I)
@check("cplx-3-08")
def _(): return COURS

P21 = z**3 - (1 + 4*I)*z**2 - 3*z - 1 - 8*I
@check("cplx-4-01")
def _(): return eq(P21.subs(z, -I), 0)
@check("cplx-4-02")
def _():
    ok = all(eq(P21.subs(z, r), 0) for r in [-I, -1 + 2*I, 2 + 3*I])
    return ok and eq(expand((z + I)*(z**2 - (1 + 5*I)*z - 8 + I)), P21) and eq(expand((3 + I)**2), 8 + 6*I) \
        and eq(expand((1 + 5*I)**2 - 4*(-8 + I)), 8 + 6*I)
@check("cplx-4-03")
def _():
    zA, zB, zC = -1 + I, 2*I, 3 - I
    zD = 2 - 2*I
    return eq(zB - zA, zC - zD)
@check("cplx-4-04")
def _(): return eq(arg(-1 + I), 3*pi/4) and Abs(-1 + I) == sqrt(2)
@check("cplx-4-05")
def _():
    m = Abs((1 - I) / 2)
    ok = lambda k: (2023 * m**k <= 1)
    return bool(ok(22)) and not bool(ok(21)) and eq(m, sqrt(2)/2)
@check("cplx-4-06")
def _():
    A, B, Cc, D = -I, 4 - I, 4 + 3*I, 3*I
    centre = (A + Cc) / 2
    r = Abs(Cc - A) / 2
    def surG1(p): return eq(Abs(p - A), Abs(p - Cc))
    def surG2(p): return eq(Abs(p - centre), r) and not eq(p, A) and not eq(p, Cc)
    return surG1(B) and surG2(B) and surG1(D) and surG2(D) and not surG1(A) and not surG1(Cc)
@check("cplx-4-07")
def _(): return eq(expand((1 + 3*I)**2), -8 + 6*I) and not eq(expand((3 + I)**2), -8 + 6*I)
@check("cplx-4-08")
def _(): return eq(expand((1 - I)**4), -4) and 2025 == 4 * 506 + 1
th = symbols("theta", real=True)
@check("cplx-5-01")
def _():
    P = z**3 - (1 + 2*cos(th))*z**2 + (1 + 2*cos(th))*z - 1
    return all(simplify(expand(P.subs(z, r), complex=True).rewrite(cos)) == 0
               for r in [1, cos(th) + I*sin(th), cos(th) - I*sin(th)])
@check("cplx-5-02")
def _():
    zG = (1 + exp(I*th) - 3*exp(-I*th)) / (1 + 1 - 3)
    return simplify(expand(zG, complex=True) - (-1 + 2*cos(th) - 4*I*sin(th))) == 0
@check("cplx-5-03")
def _():
    x, y = -1 + 2*cos(th), -4*sin(th)
    return simplify((x + 1)**2 / 4 + y**2 / 16 - 1) == 0
@check("cplx-5-04")
def _():
    zp = -4*3 + 2*2*I + 3*z
    w = 6 - 2*I
    return eq(zp - w, 3*(z - w))
P20 = z**3 - (3*sqrt(3) + 7*I)*z**2 + (-8 + 12*I*sqrt(3))*z + 12*sqrt(3) - 4*I
@check("cplx-5-05")
def _():
    return all(eq(P20.subs(z, r), 0) for r in [2*I, sqrt(3) + I, 2*sqrt(3) + 4*I]) \
        and eq(expand((sqrt(3) + 3*I)**2), expand((3*sqrt(3) + 5*I)**2 - 4*(2 + 6*I*sqrt(3))))
@check("cplx-5-06")
def _():
    A, B = 2*I, sqrt(3) + I
    return Abs(A) == 2 and Abs(B) == 2 and eq(Abs(A - B), 2)
@check("cplx-5-07")
def _():
    A, B, Cc = 2*I, sqrt(3) + I, 2*sqrt(3) + 4*I
    k = simplify((Cc - A) / (B - A))
    return eq(k, 1 + I*sqrt(3)) and eq(Abs(k), 2) and eq(arg(k), pi/3)
@check("cplx-5-08")
def _():
    A, B, Cc = 2*I, sqrt(3) + I, 2*sqrt(3) + 4*I
    bary = eq(A + 2*B - Cc, 0)
    cst = simplify(Abs(A)**2 + 2*Abs(B)**2 - Abs(Cc)**2)
    # MA² + 2MB² − MC² = 2MO² + cst = −8  ⟹  MO² = 4
    return bary and cst == -16 and Rational(-8 - cst, 2) == 4

def charger_ids():
    """Identifiants des QCM de tous les chapitres de src/data/bac-blanc (sauf index.ts)."""
    code = r"""
import { readdirSync } from 'node:fs';
const dossier = new URL('./src/data/bac-blanc/', 'file://' + process.cwd() + '/');
const ids = [];
for (const f of readdirSync(dossier).filter((f) => f.endsWith('.ts') && f !== 'index.ts').sort()) {
  const mod = await import(new URL(f, dossier).href);
  for (const v of Object.values(mod)) if (v && Array.isArray(v.qcm)) ids.push(...v.qcm.map((q) => q.id));
}
console.log(JSON.stringify(ids));
"""
    out = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)

def charger_controles_chapitres():
    """Contrôles des autres chapitres : un module par chapitre dans scripts/qcm_checks/."""
    import importlib, pathlib
    dossier = pathlib.Path(__file__).resolve().parent / "qcm_checks"
    sys.path.insert(0, str(dossier))
    import commun
    for f in sorted(dossier.glob("*.py")):
        if f.stem != "commun":
            importlib.import_module(f.stem)
    for qid, f in commun.C.items():
        if qid in C:
            raise ValueError(f"contrôle en double : {qid}")
        C[qid] = f

def main():
    charger_controles_chapitres()
    ids = charger_ids()
    faux, cours, ok = [], [], 0
    for qid in ids:
        f = C.get(qid)
        if f is None:
            faux.append((qid, "pas de contrôle")); continue
        try:
            res = f()
        except Exception as e:
            faux.append((qid, f"exception {e!r}")); continue
        if res == COURS: cours.append(qid)
        elif res is True or res == True: ok += 1
        else: faux.append((qid, "calcul différent"))
    print(f"{len(ids)} QCM : {ok} vérifiés par le calcul, {len(cours)} de cours à relire à la main, {len(faux)} en échec")
    for qid, why in faux: print("  ÉCHEC", qid, why)
    sys.exit(1 if faux else 0)

if __name__ == "__main__":
    main()
