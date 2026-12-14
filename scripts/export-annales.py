#!/usr/bin/env python3
"""Exporte les énoncés et corrections des annales de rag-service en JSON.

Sert au test « rendu fidèle » de src/lib/latex-sanitize.test.ts :

    python3 scripts/export-annales.py ../rag-service/content > /tmp/annales.json
    ANNALES_JSON=/tmp/annales.json node --test src/lib/latex-sanitize.test.ts

Le script importe les modules de contenu (dictionnaires CORRECTIONS) ;
il ne modifie rien.
"""
import importlib
import json
import sys
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: export-annales.py CHEMIN/rag-service/content", file=sys.stderr)
        return 2
    content = Path(sys.argv[1]).resolve()
    sys.path.insert(0, str(content))
    out: dict[str, dict[str, str]] = {}
    for f in sorted(content.glob("*.py")):
        try:
            mod = importlib.import_module(f.stem)
        except Exception as e:  # un module cassé ne doit pas masquer les autres
            print(f"import impossible : {f.name} ({e})", file=sys.stderr)
            continue
        corrections = getattr(mod, "CORRECTIONS", None)
        if not isinstance(corrections, dict):
            continue
        for eid, v in corrections.items():
            if not isinstance(v, dict) or not isinstance(v.get("correction"), str):
                continue
            out[eid] = {"enonce": v.get("enonce") or "", "correction": v["correction"]}
    if not out:
        print("aucune correction trouvée", file=sys.stderr)
        return 1
    json.dump(out, sys.stdout, ensure_ascii=False)
    print(f"{len(out)} exercices exportés", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
