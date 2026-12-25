"use client";

/**
 * Éditeur visuel pour la collection json_bac sur le rag-service.
 *
 * Layout : barre stats en haut · filtres + liste à gauche · éditeur à droite.
 * Le champ "Énoncé" et "Notions" sont auto-sauvegardés (debounce 700 ms ou blur).
 * Navigation prev/next respecte les filtres (matière + only_unvalidated).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MathText } from "@/components/MathText";
import { LatexSnippetToolbar } from "@/components/LatexSnippetToolbar";

type ListItem = {
  id: string;
  titre?: string;
  matiere_id: string;
  filiere_id: string;
  fichier: string;
  annee: number;
  session: string;
  exercice_numero?: string | number;
  chapitre: string;
  notions_count: number;
  ennonce_preview: string;
  has_correction: boolean;
  is_skeleton: boolean;
  validated_by_admin: boolean;
  updated_at: string | null;
};

type Full = {
  id: string;
  titre?: string;
  matiere_id: string;
  filiere_id: string;
  fichier: string;
  annee: number;
  session: string;
  matiere: string;
  filiere: string;
  exercice_numero: string | number;
  chapitre: string;
  notions_traitees: string[];
  ennonce_complet: string;
  correction?: string;
  is_skeleton?: boolean;
  validated_by_admin?: boolean;
  correction_officielle?: boolean;
  figures_enonce?: Figure[];
  figures_correction?: Figure[];
};

type Figure = { id: string; url: string; legende: string; legende_ar: string; alt: string };

type Stats = {
  total: number;
  validated: number;
  remaining: number;
  validated_pct: number;
  skeletons: number;
  filled: number;
  scope?: string;
  with_correction?: number;
  by_matiere: Record<string, number>;
  by_filiere: Record<string, number>;
};

type Neighbors = { prev: string | null; next: string | null; position: number | null; total: number };

// Mauritanie 2026 — 3 matières effectives. PC = sciences physiques (physique + chimie).
// App maths seulement : PC et SVT masqués (données conservées).
const MATIERES = ["math"] as const;
const MATIERE_LABEL: Record<string, string> = {
  math: "Math",
  pc: "Sciences Physiques",
  svt: "Sciences naturelles",
};
// 2 filières scientifiques au Bac mauritanien
const FILIERES = ["C", "D"] as const;
const SESSIONS = ["Normale", "Complémentaire"] as const;

export function ExercicesEditor() {
  // ── Filtres
  const [matiere, setMatiere] = useState<string>("math");
  const [filiere, setFiliere] = useState<string>("");
  const [onlyUnvalidated, setOnlyUnvalidated] = useState(true);
  const [skeletonFilter, setSkeletonFilter] = useState<"all" | "skeleton" | "filled">("all");
  const [search, setSearch] = useState("");
  // Recherche envoyée au serveur 300 ms après la dernière touche, pas à chaque lettre.
  const [query, setQuery] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  // Seule la dernière demande de liste s'affiche, même si une ancienne répond après.
  const listRequest = useRef(0);

  // ── Données
  const [list, setList] = useState<ListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  // ── Sélection
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [current, setCurrent] = useState<Full | null>(null);
  const [loadingCurrent, setLoadingCurrent] = useState(false);
  const [neighbors, setNeighbors] = useState<Neighbors | null>(null);
  // Lien direct /admin/exercices?id=… (page « Alertes de cours ») : l'exercice s'ouvre seul.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) setSelectedId(id);
  }, []);

  // ── Édition locale
  const [draft, setDraft] = useState<Partial<Full>>({});
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Charge la liste (et les stats)
  const reloadList = useCallback(async () => {
    const n = ++listRequest.current;
    setLoadingList(true);
    const qs = new URLSearchParams({ limit: "1500" });
    if (matiere) qs.set("matiere", matiere);
    if (filiere) qs.set("filiere", filiere);
    if (onlyUnvalidated) qs.set("validated", "false");
    if (skeletonFilter === "skeleton") qs.set("skeleton", "true");
    if (skeletonFilter === "filled") qs.set("skeleton", "false");
    if (query) qs.set("q", query);
    // Tri chronologique : année récente d'abord, normale avant compl., PC ensemble
    qs.set("sort", "chronological");
    try {
      const r = await fetch(`/api/admin/exercices?${qs.toString()}`, { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        if (n !== listRequest.current) return;
        setList(d.items ?? []);
        setTotal(d.total ?? 0);
      }
    } finally {
      if (n === listRequest.current) setLoadingList(false);
    }
  }, [matiere, filiere, onlyUnvalidated, skeletonFilter, query]);

  const reloadStats = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/exercices/stats`, { cache: "no-store" });
      if (r.ok) setStats(await r.json());
    } catch { /* silently */ }
  }, []);

  useEffect(() => { void reloadList(); }, [reloadList]);
  // Les statistiques ne dépendent pas des filtres : une fois à l'ouverture (et après un enregistrement).
  useEffect(() => { void reloadStats(); }, [reloadStats]);

  // ── Charge le détail + voisins quand on sélectionne
  useEffect(() => {
    if (!selectedId) { setCurrent(null); setNeighbors(null); return; }
    let active = true;
    void (async () => {
      setLoadingCurrent(true);
      try {
        const [d, n] = await Promise.all([
          fetch(`/api/admin/exercices/${encodeURIComponent(selectedId)}`, { cache: "no-store" }).then((r) => r.json()),
          fetch(
            `/api/admin/exercices/${encodeURIComponent(selectedId)}/neighbors?` +
              new URLSearchParams({
                ...(matiere ? { matiere } : {}),
                ...(filiere ? { filiere } : {}),
                ...(onlyUnvalidated ? { only_unvalidated: "true" } : {}),
              }).toString(),
            { cache: "no-store" },
          ).then((r) => r.json()),
        ]);
        if (!active) return;
        setCurrent(d);
        setDraft({
          ennonce_complet: d.ennonce_complet ?? "",
          correction: d.correction ?? "",
          chapitre: d.chapitre ?? "",
          notions_traitees: d.notions_traitees ?? [],
        });
        setNeighbors(n);
        setSavedAt(null);
      } finally {
        if (active) setLoadingCurrent(false);
      }
    })();
    return () => { active = false; };
  }, [selectedId, matiere, filiere, onlyUnvalidated]);

  // ── Auto-save (debounce 700 ms)
  const schedulePatch = useCallback((patch: Partial<Full>) => {
    if (!current) return;
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      void doPatch(patch);
    }, 700);
  }, [current]);

  async function doPatch(patch: Partial<Full>) {
    if (!current) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/exercices/${encodeURIComponent(current.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (r.ok) {
        const updated = await r.json();
        setCurrent(updated);
        setSavedAt(Date.now());
        // Mise à jour silencieuse de la ligne dans la liste
        setList((prev) => prev.map((it) => it.id === updated.id ? {
          ...it,
          chapitre: updated.chapitre ?? it.chapitre,
          notions_count: (updated.notions_traitees ?? []).length,
          ennonce_preview: (updated.ennonce_complet ?? "").slice(0, 140),
          validated_by_admin: !!updated.validated_by_admin,
          updated_at: updated.updated_at ?? it.updated_at,
        } : it));
      }
    } finally {
      setSaving(false);
    }
  }

  // ── Navigation
  const goPrev = () => neighbors?.prev && setSelectedId(neighbors.prev);
  const goNext = () => neighbors?.next && setSelectedId(neighbors.next);

  // ── Création d'un nouvel exo
  async function addNewExercise(input: {
    filiere_id: "C" | "D";
    matiere_id: "math" | "pc" | "svt";
    annee: number;
    session: "Normale" | "Complémentaire";
    exercice_numero: number;
  }) {
    const r = await fetch(`/api/admin/exercices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      alert(`Création impossible : ${err.error ?? r.statusText}`);
      return;
    }
    const created = await r.json();
    await reloadList();
    await reloadStats();
    setSelectedId(created.id);
  }

  // ── Suppression
  async function deleteCurrent() {
    if (!current) return;
    if (!confirm(`Supprimer l'exercice ${current.id} ? Cette action est irréversible (mais un backup automatique est créé).`)) return;
    const r = await fetch(`/api/admin/exercices/${encodeURIComponent(current.id)}`, { method: "DELETE" });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      alert(`Suppression impossible : ${err.error ?? r.statusText}`);
      return;
    }
    // Bascule vers le suivant avant que current ne devienne invalide
    const nextId = neighbors?.next ?? neighbors?.prev ?? null;
    setSelectedId(nextId);
    await reloadList();
    await reloadStats();
  }

  // ── UI helpers
  const updateDraft = (patch: Partial<Full>) => {
    setDraft((d) => ({ ...d, ...patch }));
    schedulePatch(patch);
  };

  const matiereBadge = useMemo(() => ({
    math: "bg-blue-100 text-blue-700",
    pc: "bg-purple-100 text-purple-700",
    // legacy (avant migration pc)
    physique: "bg-purple-100 text-purple-700",
    chimie: "bg-amber-100 text-amber-700",
    svt: "bg-green-100 text-green-700",
  } as Record<string, string>), []);

  const [showAddDialog, setShowAddDialog] = useState(false);

  // Mode d'affichage des champs énoncé/correction
  type PreviewMode = "code" | "split" | "preview";
  const [previewMode, setPreviewMode] = useState<PreviewMode>("split");

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-6">
      <div className="mb-4 flex flex-wrap items-baseline gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Exercices Bac · admin</h1>
        {stats && (
          <div className="text-sm text-slate-600">
            {stats.scope === "math" && <span className="font-semibold text-slate-700">Maths C + D :</span>}{" "}
            <span className="font-semibold text-slate-900">{stats.total}</span> total ·{" "}
            <span className="font-semibold text-emerald-700">{stats.validated}</span> validés ({stats.validated_pct.toFixed(0)} %) ·{" "}
            {stats.with_correction != null && (
              <><span className="font-semibold text-indigo-700">{stats.with_correction}</span> avec correction ·{" "}</>
            )}
            <span className="font-semibold text-slate-500">{stats.skeletons}</span> squelettes vides ·{" "}
            <span className="font-semibold text-amber-700">{stats.remaining}</span> restants
          </div>
        )}
        {stats && (
          <div className="flex flex-wrap gap-2 text-xs">
            {MATIERES.map((m) => {
              // pc agrège aussi les legacy physique/chimie
              const count = (m as string) === "pc"
                ? (stats.by_matiere["pc"] ?? 0) + (stats.by_matiere["physique"] ?? 0) + (stats.by_matiere["chimie"] ?? 0)
                : stats.by_matiere[m] ?? 0;
              return (
                <span key={m} className={`rounded-full px-2 py-0.5 ${matiereBadge[m]}`}>
                  {MATIERE_LABEL[m]} · {count}
                </span>
              );
            })}
          </div>
        )}
        <button
          onClick={() => setShowAddDialog(true)}
          className="ml-auto rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow hover:bg-indigo-700"
        >
          + Ajouter un exo
        </button>
      </div>

      {/* Filtres */}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        <select
          value={matiere}
          onChange={(e) => setMatiere(e.target.value)}
          className="rounded border border-slate-300 px-2 py-1 text-sm"
          title="Filtrer par matière"
        >
          {MATIERES.map((m) => <option key={m} value={m}>{MATIERE_LABEL[m]}</option>)}
        </select>
        <select
          value={filiere}
          onChange={(e) => setFiliere(e.target.value)}
          className="rounded border border-slate-300 px-2 py-1 text-sm"
          title="Filtrer par filière"
        >
          <option value="">Toutes filières</option>
          {FILIERES.map((f) => <option key={f} value={f}>Série {f}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={onlyUnvalidated}
            onChange={(e) => setOnlyUnvalidated(e.target.checked)}
          />
          Non validés seulement
        </label>
        <select
          value={skeletonFilter}
          onChange={(e) => setSkeletonFilter(e.target.value as "all" | "skeleton" | "filled")}
          className="rounded border border-slate-300 px-2 py-1 text-sm"
          title="Filtrer squelettes vides / remplis"
        >
          <option value="all">Tous</option>
          <option value="skeleton">Squelettes vides</option>
          <option value="filled">Remplis (énoncé ou correction)</option>
        </select>
        <input
          type="search"
          placeholder="Recherche dans l'énoncé, chapitre, fichier…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full flex-1 rounded border border-slate-300 px-2 py-1 text-sm sm:w-auto sm:min-w-[280px]"
        />
        <span className="text-xs text-slate-500">{loadingList ? "Chargement…" : `${total} résultat(s)`}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(300px,1fr)_minmax(500px,2fr)]">
        {/* Liste à gauche */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="max-h-[75vh] overflow-y-auto">
            {list.length === 0 && !loadingList ? (
              <div className="p-6 text-center text-sm text-slate-500">Aucun exercice.</div>
            ) : list.map((it, idx) => {
              const prev = list[idx - 1];
              const showHeader =
                !prev || prev.annee !== it.annee || prev.session !== it.session;
              return (
                <div key={it.id}>
                  {showHeader && (
                    <div className="sticky top-0 z-10 bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 border-y border-slate-200">
                      {it.annee} · {it.session}
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedId(it.id)}
                    // Jusqu'à 1 500 lignes : le navigateur ne dessine que celles à l'écran.
                    className={`block w-full border-b border-slate-100 px-3 py-2 text-left text-sm [contain-intrinsic-size:auto_3.5rem] [content-visibility:auto] hover:bg-slate-50 ${
                      selectedId === it.id ? "bg-indigo-50 ring-1 ring-indigo-300" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-xs ${matiereBadge[it.matiere_id] ?? "bg-slate-100"}`}>
                        {it.matiere_id}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                        {it.filiere_id}
                      </span>
                      {typeof it.exercice_numero !== "undefined" && (
                        <span className="text-[11px] font-mono text-slate-500">ex{it.exercice_numero}</span>
                      )}
                      {it.is_skeleton && (
                        <span className="rounded bg-slate-100 px-1 py-0.5 text-[10px] text-slate-500">vide</span>
                      )}
                      {it.has_correction && (
                        <span className="rounded bg-emerald-50 px-1 py-0.5 text-[10px] text-emerald-700">+corr</span>
                      )}
                      {it.validated_by_admin && <span className="text-emerald-600 text-xs">✓</span>}
                    </div>
                    <div className="mt-0.5 truncate font-medium text-slate-900">{it.chapitre || (it.is_skeleton ? <span className="text-slate-400 italic">(squelette vide)</span> : "(sans chapitre)")}</div>
                    <div className="truncate text-xs text-slate-500">{it.ennonce_preview || "(pas encore d'énoncé)"}…</div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dialog Ajouter */}
        {showAddDialog && (
          <AddExerciseDialog
            onClose={() => setShowAddDialog(false)}
            onCreate={async (input) => {
              await addNewExercise(input);
              setShowAddDialog(false);
            }}
          />
        )}

        {/* Éditeur à droite */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          {!selectedId ? (
            <div className="flex h-full min-h-[60vh] flex-col items-center justify-center text-center text-slate-500">
              <p>← Sélectionne un exercice à gauche pour le corriger.</p>
            </div>
          ) : loadingCurrent || !current ? (
            <div className="text-slate-500">Chargement…</div>
          ) : (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="font-mono text-xs text-slate-500">{current.id}</div>
                  <div className="mt-1 text-sm text-slate-700">
                    <span className={`mr-1 rounded px-1.5 py-0.5 text-xs ${matiereBadge[current.matiere_id] ?? "bg-slate-100"}`}>
                      {current.matiere_id}
                    </span>
                    <span className="font-semibold">{current.fichier}</span> · ex {current.exercice_numero}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {current.annee} · {current.session} · {current.filiere_id} ({current.filiere})
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 text-xs">
                  <div>
                    {saving ? (
                      <span className="text-amber-600">💾 Sauvegarde…</span>
                    ) : savedAt ? (
                      <span className="text-emerald-600">✓ Sauvegardé</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                    {neighbors?.position && (
                      <span className="ml-2 text-slate-400">
                        {neighbors.position} / {neighbors.total}
                      </span>
                    )}
                  </div>
                  {/* Toggle vue : code / split / preview */}
                  <div className="inline-flex overflow-hidden rounded-full border border-slate-300 text-[11px] font-medium">
                    {(["code", "split", "preview"] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setPreviewMode(m)}
                        className={`px-2.5 py-1 transition ${
                          previewMode === m
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                        title={
                          m === "code"
                            ? "Édition seule (texte brut)"
                            : m === "split"
                              ? "Côte à côte (édition + aperçu)"
                              : "Aperçu seul (rendu LaTeX)"
                        }
                      >
                        {m === "code" ? "Code" : m === "split" ? "Code ⇆ Aperçu" : "Aperçu"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chapitre */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Chapitre</label>
                <input
                  type="text"
                  value={draft.chapitre ?? ""}
                  onChange={(e) => updateDraft({ chapitre: e.target.value })}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>

              {/* Notions */}
              <NotionsEditor
                value={draft.notions_traitees ?? []}
                onChange={(v) => updateDraft({ notions_traitees: v })}
              />

              {/* Énoncé */}
              <MathTextField
                label="Énoncé complet"
                value={draft.ennonce_complet ?? ""}
                onChange={(v) => updateDraft({ ennonce_complet: v })}
                placeholder="Colle ou corrige l'énoncé ici. Tu peux écrire avec des $...$ pour le LaTeX."
                mode={previewMode}
              />

              <FiguresEditor
                title="Figures de l'énoncé"
                value={current.figures_enonce ?? []}
                onSave={(v) => doPatch({ figures_enonce: v })}
              />

              {/* Correction */}
              <MathTextField
                label="Correction (solution rédigée)"
                value={draft.correction ?? ""}
                onChange={(v) => updateDraft({ correction: v })}
                placeholder="Colle la correction officielle (style IPN). LaTeX OK avec $...$ et $$...$$."
                mode={previewMode}
              />

              <FiguresEditor
                title="Figures de la correction"
                value={current.figures_correction ?? []}
                onSave={(v) => doPatch({ figures_correction: v })}
              />

              {/* Validé + nav + suppression */}
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={!!current.validated_by_admin}
                    onChange={(e) => doPatch({ validated_by_admin: e.target.checked })}
                  />
                  ✓ Validé par admin
                </label>
                <label
                  className="flex items-center gap-2 text-sm text-slate-700"
                  title="Décoché : correction rédigée sans corrigé officiel. L'élève verra « non vérifié »."
                >
                  <input
                    type="checkbox"
                    checked={current.correction_officielle !== false}
                    onChange={(e) => doPatch({ correction_officielle: e.target.checked })}
                  />
                  Correction officielle
                </label>
                <button
                  onClick={deleteCurrent}
                  className="rounded-full border border-rose-300 px-3 py-1.5 text-xs text-rose-700 hover:bg-rose-50"
                  title="Supprimer cet exercice (backup automatique)"
                >
                  🗑 Supprimer
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={goPrev}
                    disabled={!neighbors?.prev}
                    className="rounded-full border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
                  >
                    ◀ Précédent
                  </button>
                  <button
                    onClick={goNext}
                    disabled={!neighbors?.next}
                    className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white shadow disabled:opacity-40"
                  >
                    Suivant ▶
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// ─── Sous-composant : notions sous forme de tags ─────────────────────────────

// ─── Dialog : créer un nouvel exercice squelette ─────────────────────────────

function AddExerciseDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (input: {
    filiere_id: "C" | "D";
    matiere_id: "math" | "pc" | "svt";
    annee: number;
    session: "Normale" | "Complémentaire";
    exercice_numero: number;
  }) => Promise<void>;
}) {
  const currentYear = new Date().getFullYear();
  const [filiere_id, setFiliere] = useState<"C" | "D">("C");
  const [matiere_id, setMatiere] = useState<"math" | "pc" | "svt">("math");
  const [annee, setAnnee] = useState<number>(currentYear);
  const [session, setSession] = useState<"Normale" | "Complémentaire">("Normale");
  const [exercice_numero, setExNum] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
        <h2 className="mb-3 text-lg font-bold text-slate-900">Ajouter un exercice</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            <span className="block text-xs font-semibold text-slate-500">Filière</span>
            <select value={filiere_id} onChange={(e) => setFiliere(e.target.value as "C" | "D")}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5">
              {FILIERES.map((f) => <option key={f} value={f}>Série {f}</option>)}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-xs font-semibold text-slate-500">Matière</span>
            <select value={matiere_id} onChange={(e) => setMatiere(e.target.value as "math" | "pc" | "svt")}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5">
              {MATIERES.map((m) => <option key={m} value={m}>{MATIERE_LABEL[m]}</option>)}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-xs font-semibold text-slate-500">Année</span>
            <input type="number" value={annee} min={1990} max={currentYear + 1}
              onChange={(e) => setAnnee(parseInt(e.target.value) || currentYear)}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5" />
          </label>
          <label className="text-sm">
            <span className="block text-xs font-semibold text-slate-500">Session</span>
            <select value={session} onChange={(e) => setSession(e.target.value as "Normale" | "Complémentaire")}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5">
              {SESSIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-xs font-semibold text-slate-500">Numéro de l'exo</span>
            <input type="number" value={exercice_numero} min={1} max={20}
              onChange={(e) => setExNum(parseInt(e.target.value) || 1)}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5" />
          </label>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button onClick={onClose} className="rounded-full border border-slate-300 px-4 py-1.5 text-sm">
            Annuler
          </button>
          <button
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                await onCreate({ filiere_id, matiere_id, annee, session, exercice_numero });
              } finally {
                setSubmitting(false);
              }
            }}
            className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white shadow disabled:opacity-50"
          >
            {submitting ? "Création…" : "Créer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Champ texte avec aperçu LaTeX live ──────────────────────────────────────
// Synchronisé avec le draft (auto-save debounce du parent).
// Mode "code" : textarea seule (pleine largeur).
// Mode "split" : textarea + aperçu côte à côte (chacun 50%).
// Mode "preview" : aperçu seul (pleine largeur), lecture seule.

function MathTextField({
  label,
  value,
  onChange,
  placeholder,
  mode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mode: "code" | "split" | "preview";
}) {
  const charCount = value.length;
  const showCode = mode === "code" || mode === "split";
  const showPreview = mode === "preview" || mode === "split";
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
        <span className="ml-2 font-normal text-slate-400">{charCount} caractères</span>
      </label>
      <div className="mt-1">
        {showCode && (
          <LatexSnippetToolbar
            textareaRef={textareaRef}
            value={value}
            onChange={onChange}
          />
        )}
        <div
          className={`grid gap-3 ${
            mode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {showCode && (
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="h-56 w-full rounded-b border border-slate-300 px-3 py-2 font-mono text-sm leading-relaxed"
              placeholder={placeholder}
              spellCheck={false}
            />
          )}
          {showPreview && (
            <div
              className="h-56 overflow-y-auto rounded border border-slate-200 bg-slate-50/60 px-4 py-2"
              aria-label={`Aperçu LaTeX : ${label}`}
            >
              {value.trim() ? (
                <MathText text={value} />
              ) : (
                <div className="py-8 text-center text-xs italic text-slate-400">
                  Aperçu vide — commence à écrire à gauche.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotionsEditor({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState("");
  const add = () => {
    const v = input.trim();
    if (!v) return;
    if (value.includes(v)) { setInput(""); return; }
    onChange([...value, v]);
    setInput("");
  };
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
        Notions traitées
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-1.5 rounded border border-slate-300 px-2 py-1.5">
        {value.map((n, i) => (
          <span key={i} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs">
            {n}
            <button
              onClick={() => remove(i)}
              className="text-slate-400 hover:text-rose-600"
              type="button"
              aria-label="Retirer"
            >✕</button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            } else if (e.key === "Backspace" && !input && value.length) {
              remove(value.length - 1);
            }
          }}
          onBlur={add}
          placeholder="+ ajouter une notion (Entrée)"
          className="min-w-[180px] flex-1 border-0 px-1 py-0.5 text-sm outline-none"
        />
      </div>
    </div>
  );
}


// ─── Figures (dessins) d'un exercice ─────────────────────────────────────────
function FiguresEditor({
  title,
  value,
  onSave,
}: {
  title: string;
  value: Figure[];
  onSave: (v: Figure[]) => Promise<void> | void;
}) {
  const [list, setList] = useState<Figure[]>(value);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const valueKey = JSON.stringify(value);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setList(value), [valueKey]);

  async function upload(file: File) {
    setErr(null);
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setErr("Format refusé : PNG, JPEG ou WebP seulement.");
      return;
    }
    if (file.size > 6_000_000) {
      setErr("Image trop lourde (max 1,5 Mo).");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/figures", { method: "POST", body: file });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || res.statusText);
      const next = [...list, { id: j.name, url: j.url, legende: "", legende_ar: "", alt: "" }];
      setList(next);
      await onSave(next);
    } catch (e) {
      setErr(String(e instanceof Error ? e.message : e));
    } finally {
      setBusy(false);
    }
  }

  function edit(i: number, patch: Partial<Figure>) {
    setList((l) => l.map((f, k) => (k === i ? { ...f, ...patch } : f)));
  }
  async function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
    await onSave(next);
  }
  async function remove(i: number) {
    if (!confirm("Retirer cette figure de l'exercice ?")) return;
    const next = list.filter((_, k) => k !== i);
    setList(next);
    await onSave(next);
  }

  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-700">🖼 {title}</span>
        <label className="cursor-pointer rounded-full border border-indigo-300 px-3 py-1 text-xs text-indigo-700 hover:bg-indigo-50">
          {busy ? "Envoi…" : "+ Ajouter une figure"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void upload(f);
            }}
          />
        </label>
      </div>
      {err && <p className="mb-2 text-xs text-rose-600">{err}</p>}
      {list.length === 0 && <p className="text-xs text-slate-400">Aucune figure.</p>}
      <div className="space-y-3">
        {list.map((f, i) => (
          <div key={f.id + i} className="flex gap-3 rounded border border-slate-200 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt={f.alt} className="h-24 w-32 flex-none rounded bg-white object-contain" />
            <div className="flex flex-1 flex-col gap-1 text-xs">
              <input className="rounded border-slate-300 text-xs" placeholder="Légende (FR)"
                value={f.legende} onChange={(e) => edit(i, { legende: e.target.value })} onBlur={() => onSave(list)} />
              <input className="rounded border-slate-300 text-xs" dir="rtl" placeholder="التعليق (AR)"
                value={f.legende_ar} onChange={(e) => edit(i, { legende_ar: e.target.value })} onBlur={() => onSave(list)} />
              <input className="rounded border-slate-300 text-xs" placeholder="Description pour l'IA et l'accessibilité (ce que montre la figure)"
                value={f.alt} onChange={(e) => edit(i, { alt: e.target.value })} onBlur={() => onSave(list)} />
              <div className="flex gap-2">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-slate-500 disabled:opacity-30">↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} className="text-slate-500 disabled:opacity-30">↓</button>
                <button type="button" onClick={() => remove(i)} className="ml-auto text-rose-600">🗑 Retirer</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
