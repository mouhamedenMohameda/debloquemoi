"""Outils communs des contrôles de QCM par chapitre (chargés par scripts/verifier-qcm.py).

Chaque module du dossier enregistre ses contrôles avec @check("id") (le
contrôle renvoie True si la bonne réponse est confirmée par le calcul) ou les
marque cours(...) quand la réponse se relit à la main (définition, méthode).
"""
from math import isclose

C = {}
COURS = "cours"


def check(qid):
    def deco(f):
        if qid in C:
            raise ValueError(f"contrôle en double : {qid}")
        C[qid] = f
        return f
    return deco


def cours(*ids):
    for qid in ids:
        if qid in C:
            raise ValueError(f"contrôle en double : {qid}")
        C[qid] = lambda: COURS


def proche(a, b, rel=1e-2):
    """Égalité à 1 % près (valeurs numériques arrondies dans les énoncés)."""
    return isclose(a, b, rel_tol=rel, abs_tol=1e-12)
