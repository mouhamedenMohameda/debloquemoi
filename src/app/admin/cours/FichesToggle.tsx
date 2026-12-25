"use client";

/**
 * Interrupteur « fiches de cours dans le correcteur » (éteint par défaut).
 * Allumé : /catalog/questions renvoie les fiches des cours BacUp utiles à
 * l'exercice et /api/hint les met en fin de consigne. Les corrections déjà en
 * cache ne changent pas.
 */
import { useEffect, useState } from "react";

export function FichesToggle() {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/correcteur", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
        setOn(Boolean(j.fiches_cours));
      })
      .catch((e) => setError(String(e.message || e)));
  }, []);

  async function toggle() {
    if (on === null) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/admin/correcteur", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fiches_cours: !on }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setOn(Boolean(j.fiches_cours));
    } catch (e) {
      setError(String((e as Error).message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Fiches de cours dans le correcteur</h2>
          <p className="text-xs text-slate-600">
            Allumé : la correction d&apos;un exercice reçoit les fiches des cours BacUp de ses notions (800 tokens au plus).
            Les corrections déjà en cache ne changent pas.
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          disabled={on === null || busy}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50 ${
            on ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-500 hover:bg-slate-600"
          }`}
        >
          {on === null ? "…" : on ? "Allumé" : "Éteint"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </section>
  );
}
