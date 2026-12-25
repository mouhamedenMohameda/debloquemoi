"use client";

/**
 * Alertes « cours à revoir » : notions que le correcteur trouve absentes ou trop
 * peu traitées dans les fiches des cours BacUp (lignes cachées de ses réponses,
 * ou notions sans fiche vues par le service). Filtres par matière et statut ;
 * « Corrigé » quand le cours est revu, « Faux signal » sinon.
 */
import { useCallback, useEffect, useState } from "react";

type Alerte = {
  id: string;
  matiere: "math" | "pc" | "svt";
  chapitre: string;
  notion: string;
  statut_cours: string;
  statut: "nouvelle" | "corrigee" | "faux_signal";
  nb_exercices: number;
  sources: string[];
  questions: string[];
  exemples?: { exercice: string; id: string | null; extrait: string }[];
  cours: { dossier: string; pdf: string }[];
  derniere?: string;
};

const MATIERES = [
  { id: "", label: "Toutes" },
  { id: "math", label: "Maths" },
  { id: "pc", label: "Physique-chimie" },
  { id: "svt", label: "Sciences naturelles" },
];
const STATUTS = [
  { id: "nouvelle", label: "Nouvelles" },
  { id: "corrigee", label: "Corrigées" },
  { id: "faux_signal", label: "Faux signaux" },
  { id: "", label: "Toutes" },
];
const NOM_STATUT: Record<Alerte["statut"], string> = {
  nouvelle: "Nouvelle",
  corrigee: "Corrigée",
  faux_signal: "Faux signal",
};
const NOM_COURS: Record<string, string> = {
  absente: "absente du cours",
  "trop peu": "trop peu traitée",
  "cours absent": "chapitre sans cours",
};

export function AlertesCours() {
  const [matiere, setMatiere] = useState("");
  const [statut, setStatut] = useState("nouvelle");
  const [rows, setRows] = useState<Alerte[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setError(null);
    try {
      const q = new URLSearchParams();
      if (statut) q.set("statut", statut);
      if (matiere) q.set("matiere", matiere);
      const r = await fetch(`/api/admin/correcteur/alertes?${q}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      setRows(j.alertes ?? []);
    } catch (e) {
      setError(String((e as Error).message || e));
      setRows([]);
    }
  }, [statut, matiere]);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function changer(id: string, nouveau: Alerte["statut"]) {
    setBusy(id);
    setError(null);
    try {
      const r = await fetch("/api/admin/correcteur/alertes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, statut: nouveau }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
      await charger();
    } catch (e) {
      setError(String((e as Error).message || e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-xl font-extrabold text-slate-900">Alertes de cours</h1>
      <p className="mt-1 text-sm text-slate-600">
        Notions que le correcteur a trouvées absentes ou trop peu traitées dans les cours BacUp. Elles n&apos;arrivent
        que quand l&apos;interrupteur « Fiches de cours dans le correcteur » (page Cours) est allumé.
      </p>

      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex gap-1">
          {MATIERES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMatiere(m.id)}
              className={`rounded-full px-3 py-1 ${matiere === m.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {STATUTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatut(s.id)}
              className={`rounded-full px-3 py-1 ${statut === s.id ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {rows === null ? (
        <p className="mt-6 text-sm text-slate-500">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">Aucune alerte.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((a) => (
            <li key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {MATIERES.find((m) => m.id === a.matiere)?.label} · {a.chapitre}
                  </p>
                  <p className="mt-0.5 font-bold text-slate-900">{a.notion}</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {NOM_COURS[a.statut_cours] ?? a.statut_cours} · {a.nb_exercices} exercice{a.nb_exercices > 1 ? "s" : ""} ·{" "}
                    {a.sources.map((s) => (s === "ia" ? "vue par le correcteur" : "vue par le code")).join(" et ")} ·{" "}
                    {NOM_STATUT[a.statut]}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {a.statut !== "corrigee" && (
                    <button
                      type="button"
                      disabled={busy === a.id}
                      onClick={() => changer(a.id, "corrigee")}
                      className="rounded-full bg-emerald-600 px-3 py-1 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Corrigé
                    </button>
                  )}
                  {a.statut !== "faux_signal" && (
                    <button
                      type="button"
                      disabled={busy === a.id}
                      onClick={() => changer(a.id, "faux_signal")}
                      className="rounded-full bg-slate-200 px-3 py-1 text-sm font-semibold text-slate-800 hover:bg-slate-300 disabled:opacity-50"
                    >
                      Faux signal
                    </button>
                  )}
                  {a.statut !== "nouvelle" && (
                    <button
                      type="button"
                      disabled={busy === a.id}
                      onClick={() => changer(a.id, "nouvelle")}
                      className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700 disabled:opacity-50"
                    >
                      Rouvrir
                    </button>
                  )}
                </div>
              </div>
              {a.cours.length > 0 && (
                <p className="mt-2 text-sm">
                  Cours à revoir :{" "}
                  {a.cours.map((c, i) => (
                    <span key={c.dossier}>
                      {i > 0 && ", "}
                      <a href={`/static/cours/${c.pdf}`} target="_blank" rel="noreferrer" className="text-indigo-700 underline">
                        {c.pdf.replace(/-bacup\.pdf$/, "")}
                      </a>
                    </span>
                  ))}
                </p>
              )}
              {!!a.exemples?.length && (
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {a.exemples.map((e) => (
                    <li key={e.exercice}>
                      {e.id ? (
                        <a href={`/admin/exercices?id=${encodeURIComponent(e.id)}`} className="text-indigo-700 underline">
                          {e.id}
                        </a>
                      ) : (
                        <span className="text-slate-500">Exercice envoyé par un élève</span>
                      )}
                      {e.extrait && <span className="text-slate-500"> — {e.extrait}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {a.questions.length > 0 && (
                <p className="mt-1 text-xs text-slate-500">Questions : {a.questions.join(", ")}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
