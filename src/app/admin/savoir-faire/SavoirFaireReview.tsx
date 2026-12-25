"use client";

/**
 * Relecture des savoir-faire des annales, en maths, physique-chimie ou SVT.
 *
 * À gauche : les chapitres et leurs savoir-faire, avec le nombre de questions
 * des annales, de sujets et de notions rangés dedans. À droite : le
 * savoir-faire ouvert, pour le renommer, le valider, le fusionner dans un
 * autre, et déplacer une notion ou une question mal rangée. Le panneau
 * « À classer » liste ce que la reconnaissance automatique n'a pas su ranger.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { MathText } from "@/components/MathText";
import type {
  SkillAction,
  SkillDetail,
  SkillOverview,
  SkillQuestion,
  SkillRef,
  SkillRow,
  SkillsToClassify,
} from "@/lib/rag-admin";

const SOURCE_LABEL: Record<SkillQuestion["source"], string> = {
  admin: "corrigée",
  motifs: "auto",
  herite: "héritée",
  aucun: "aucune",
};

type Matiere = "math" | "pc" | "svt";

const MATIERES: { id: Matiere; label: string }[] = [
  { id: "math", label: "Maths" },
  { id: "pc", label: "Physique-chimie" },
  { id: "svt", label: "Sciences naturelles" },
];

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { cache: "no-store", ...init });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d as { error?: string }).error || r.statusText);
  return d as T;
}

function post(a: SkillAction, matiere: Matiere) {
  return api("/api/admin/savoir-faire", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...a, matiere }),
  });
}

function Pill({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "indigo" }) {
  const cls = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    indigo: "bg-indigo-50 text-indigo-700",
  }[tone];
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

/** Liste déroulante de tous les savoir-faire, groupés par chapitre. */
function SkillSelect({
  autres,
  value,
  onChange,
  exclude,
  placeholder,
}: {
  autres: SkillRef[];
  value: string;
  onChange: (v: string) => void;
  exclude?: string;
  placeholder: string;
}) {
  const groups = useMemo(() => {
    const m = new Map<string, SkillRef[]>();
    for (const s of autres) {
      if (s.id === exclude) continue;
      const k = s.chapitre ?? "";
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return [...m.entries()];
  }, [autres, exclude]);
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="max-w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
    >
      <option value="">{placeholder}</option>
      {groups.map(([ch, list]) => (
        <optgroup key={ch} label={ch}>
          {list.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

function QuestionItem({
  q,
  autres,
  current,
  onMove,
  busy,
}: {
  q: SkillQuestion;
  autres: SkillRef[];
  current?: string;
  onMove: (q: SkillQuestion, skills: string[]) => void;
  busy: boolean;
}) {
  const [target, setTarget] = useState("");
  const others = q.skills.filter((s) => s.id !== current);
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span className="font-semibold text-slate-700">
          Bac {q.filiere ?? "?"} {q.annee ?? ""} {q.session ?? ""} · exercice {q.exercice ?? "?"} · question {q.key}
        </span>
        <Pill tone={q.source === "admin" ? "green" : q.source === "herite" ? "amber" : "slate"}>
          {SOURCE_LABEL[q.source]}
        </Pill>
        {others.map((s) => (
          <Pill key={s.id} tone="indigo">
            + {s.label}
          </Pill>
        ))}
      </div>
      <div className="mt-1 text-sm text-slate-800">
        <MathText text={q.question} />
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <SkillSelect autres={autres} value={target} onChange={setTarget} placeholder="Ranger dans…" />
        <button
          disabled={!target || busy}
          onClick={() => onMove(q, [target])}
          className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
          title="Remplace les savoir-faire de cette question"
        >
          Déplacer
        </button>
        <button
          disabled={!target || busy}
          onClick={() => onMove(q, [...q.skills.map((s) => s.id), target])}
          className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 disabled:opacity-40"
          title="Garde les savoir-faire actuels et ajoute celui-ci"
        >
          Ajouter
        </button>
        {current && (
          <button
            disabled={busy}
            onClick={() => onMove(q, q.skills.map((s) => s.id).filter((id) => id !== current))}
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
          >
            Retirer d&apos;ici
          </button>
        )}
      </div>
    </li>
  );
}

function DetailPanel({
  id,
  matiere,
  onChanged,
  onOpen,
}: {
  id: string;
  matiere: Matiere;
  onChanged: () => void;
  onOpen: (id: string) => void;
}) {
  const [d, setD] = useState<SkillDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");
  const [mergeTarget, setMergeTarget] = useState("");
  const [notionTarget, setNotionTarget] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(40);

  const load = useCallback(async () => {
    setError(null);
    try {
      const r = await api<SkillDetail>(
        `/api/admin/savoir-faire?vue=detail&id=${encodeURIComponent(id)}&matiere=${matiere}`,
      );
      setD(r);
      setLabel(r.skill.label);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [id, matiere]);

  useEffect(() => {
    setD(null);
    setShown(40);
    void load();
  }, [load]);

  const run = async (a: SkillAction, reload = true): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      await post(a, matiere);
      if (reload) await load();
      onChanged();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (error && !d) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  if (!d) return <p className="text-sm text-slate-500">Chargement…</p>;
  const s = d.skill;

  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.chapitre}</div>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-base font-bold text-slate-900"
        />
        <button
          disabled={busy || !label.trim() || label.trim() === s.label}
          onClick={() => run({ action: "skill", id: s.id, label: label.trim() })}
          className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Renommer
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {s.statut === "valide" ? (
          <>
            <Pill tone="green">Validé</Pill>
            <button
              disabled={busy}
              onClick={() => run({ action: "skill", id: s.id, statut: "propose" })}
              className="text-xs font-semibold text-slate-500 underline"
            >
              Remettre en proposé
            </button>
          </>
        ) : (
          <button
            disabled={busy}
            onClick={() => run({ action: "skill", id: s.id, statut: "valide" })}
            className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            Valider ce savoir-faire
          </button>
        )}
        {s.generique && <Pill>Fourre-tout : utilisé seulement si rien d&apos;autre ne va</Pill>}
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <SkillSelect
          autres={d.autres}
          value={mergeTarget}
          onChange={setMergeTarget}
          exclude={s.id}
          placeholder="Fusionner dans…"
        />
        <button
          disabled={busy || !mergeTarget}
          onClick={() => {
            const t = d.autres.find((o) => o.id === mergeTarget);
            if (!t || !window.confirm(`Fusionner « ${s.label} » dans « ${t.label} » ?`)) return;
            const target = mergeTarget;
            void run({ action: "fusion", source: s.id, target }, false).then((ok) => {
              if (ok) onOpen(target);
            });
          }}
          className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 disabled:opacity-40"
        >
          Fusionner
        </button>
      </div>
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <h3 className="mt-6 text-sm font-bold text-slate-900">
        Notions rangées ici ({d.notions.length})
      </h3>
      <p className="text-xs text-slate-500">Les libellés tirés des annales que ce savoir-faire remplace.</p>
      <ul className="mt-2 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
        {d.notions.map((n) => (
          <li key={n.id} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 text-slate-800">{n.label}</span>
            {n.exercices > 0 && <Pill>{n.exercices} exo{n.exercices > 1 ? "s" : ""}</Pill>}
            {n.source === "admin" && <Pill tone="green">corrigée</Pill>}
            <SkillSelect
              autres={d.autres}
              value={notionTarget[n.id] ?? ""}
              onChange={(v) => setNotionTarget((m) => ({ ...m, [n.id]: v }))}
              exclude={s.id}
              placeholder="Déplacer vers…"
            />
            <button
              disabled={busy || !notionTarget[n.id]}
              onClick={() =>
                run({
                  action: "notion",
                  notion_id: n.id,
                  skills: [...n.skills.filter((x) => x !== s.id), notionTarget[n.id]],
                })
              }
              className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
            >
              OK
            </button>
          </li>
        ))}
        {d.notions.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Aucune notion.</li>}
      </ul>

      <h3 className="mt-6 text-sm font-bold text-slate-900">
        Questions des annales ({d.questions_total})
      </h3>
      <p className="text-xs text-slate-500">
        « auto » : reconnue sur son texte ; « héritée » : reprise de la question précédente du même numéro.
      </p>
      <ul className="mt-1 divide-y divide-slate-100">
        {d.questions.slice(0, shown).map((q) => (
          <QuestionItem
            key={`${q.exo_id}|${q.key}`}
            q={q}
            autres={d.autres}
            current={s.id}
            busy={busy}
            onMove={(qq, skills) => run({ action: "question", exo_id: qq.exo_id, key: qq.key, skills })}
          />
        ))}
      </ul>
      {d.questions.length > shown && (
        <button
          onClick={() => setShown((n) => n + 40)}
          className="mt-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
        >
          Voir 40 de plus
        </button>
      )}
    </div>
  );
}

function ToClassifyPanel({ matiere, onChanged }: { matiere: Matiere; onChanged: () => void }) {
  const [d, setD] = useState<SkillsToClassify | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(40);

  const load = useCallback(async () => {
    try {
      setD(await api<SkillsToClassify>(`/api/admin/savoir-faire?vue=a-classer&matiere=${matiere}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [matiere]);
  useEffect(() => {
    void load();
  }, [load]);

  const move = async (a: SkillAction) => {
    setBusy(true);
    setError(null);
    try {
      await post(a, matiere);
      await load();
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  if (error && !d) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  if (!d) return <p className="text-sm text-slate-500">Chargement…</p>;
  return (
    <div>
      <h2 className="text-lg font-bold text-slate-900">À classer</h2>
      <p className="text-xs text-slate-500">
        {d.notions.length} notion{d.notions.length > 1 ? "s" : ""} et {d.questions_total} question
        {d.questions_total > 1 ? "s" : ""} sans savoir-faire.
      </p>
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {d.notions.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
          {d.notions.map((n) => (
            <NotionToClassify key={n.id} n={n} autres={d.autres} busy={busy} onPick={(sid) =>
              move({ action: "notion", notion_id: n.id, skills: [sid] })} />
          ))}
        </ul>
      )}
      <ul className="mt-2 divide-y divide-slate-100">
        {d.questions.slice(0, shown).map((q) => (
          <QuestionItem
            key={`${q.exo_id}|${q.key}`}
            q={q}
            autres={d.autres}
            busy={busy}
            onMove={(qq, skills) => move({ action: "question", exo_id: qq.exo_id, key: qq.key, skills })}
          />
        ))}
      </ul>
      {d.questions.length > shown && (
        <button
          onClick={() => setShown((n) => n + 40)}
          className="mt-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
        >
          Voir 40 de plus
        </button>
      )}
    </div>
  );
}

function NotionToClassify({
  n,
  autres,
  busy,
  onPick,
}: {
  n: { id: string; label: string };
  autres: SkillRef[];
  busy: boolean;
  onPick: (sid: string) => void;
}) {
  const [t, setT] = useState("");
  return (
    <li className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
      <span className="min-w-0 flex-1 text-slate-800">{n.label}</span>
      <SkillSelect autres={autres} value={t} onChange={setT} placeholder="Ranger dans…" />
      <button
        disabled={busy || !t}
        onClick={() => onPick(t)}
        className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
      >
        OK
      </button>
    </li>
  );
}

function SkillLine({ s, active, onOpen }: { s: SkillRow; active: boolean; onOpen: () => void }) {
  return (
    <li>
      <button
        onClick={onOpen}
        className={`w-full rounded-lg px-2.5 py-2 text-left ${active ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"}`}
      >
        <div className="flex items-start gap-2">
          <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${s.statut === "valide" ? "bg-emerald-500" : "bg-slate-300"}`} />
          <span className={`text-sm ${s.generique ? "italic text-slate-500" : "text-slate-800"}`}>{s.label}</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1 pl-4">
          <Pill tone={s.questions ? "indigo" : "slate"}>{s.questions} question{s.questions > 1 ? "s" : ""}</Pill>
          <Pill>{s.sujets} sujet{s.sujets > 1 ? "s" : ""}</Pill>
          <Pill>{s.notions} notion{s.notions > 1 ? "s" : ""}</Pill>
          {s.derniere_annee && (
            <Pill>
              {s.premiere_annee === s.derniere_annee ? s.derniere_annee : `${s.premiere_annee}–${s.derniere_annee}`}
            </Pill>
          )}
        </div>
      </button>
    </li>
  );
}

export function SavoirFaireReview() {
  const [matiere, setMatiere] = useState<Matiere>("math");
  const [data, setData] = useState<SkillOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null); // id, ou "__a_classer"
  const [filter, setFilter] = useState("");
  const [newChap, setNewChap] = useState("");
  const [newLabel, setNewLabel] = useState("");

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await api<SkillOverview>(`/api/admin/savoir-faire?matiere=${matiere}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [matiere]);
  useEffect(() => {
    void load();
  }, [load]);

  const f = filter.trim().toLowerCase();
  const chapitres = useMemo(
    () =>
      (data?.chapitres ?? [])
        .map((c) => ({ ...c, skills: f ? c.skills.filter((s) => s.label.toLowerCase().includes(f)) : c.skills }))
        .filter((c) => c.skills.length > 0),
    [data, f],
  );

  const create = async () => {
    try {
      const r = await post({ action: "nouveau", chapitre: newChap, label: newLabel.trim() }, matiere);
      setNewLabel("");
      await load();
      const id = (r as { id?: string }).id;
      if (id) setOpen(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const t = data?.totaux;
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-slate-900">🧩 Savoir-faire des annales</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Les notions tirées des annales sont regroupées en savoir-faire par chapitre, et chaque question des
        annales est rangée dans ses savoir-faire. Relis chaque savoir-faire : renomme-le, déplace ce qui est mal
        rangé, puis valide-le. Ce qui est validé servira aux fréquences par chapitre et à la révision après une
        erreur.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Matière">
        {MATIERES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={matiere === m.id}
            onClick={() => {
              if (m.id === matiere) return;
              setMatiere(m.id);
              setData(null);
              setOpen(null);
              setNewChap("");
            }}
            className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${
              matiere === m.id ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-700 ring-slate-200"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      {t && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Pill>{t.skills} savoir-faire</Pill>
          <Pill tone={t.valides === t.skills ? "green" : "amber"}>
            {t.valides} validé{t.valides > 1 ? "s" : ""}
          </Pill>
          <Pill>{t.questions} questions · {t.sujets} sujets</Pill>
          <Pill>{t.notions} notions</Pill>
          <button onClick={() => setOpen("__a_classer")}>
            <Pill tone={t.questions_sans + t.notions_sans ? "amber" : "green"}>
              À classer : {t.questions_sans} question{t.questions_sans > 1 ? "s" : ""}, {t.notions_sans} notion
              {t.notions_sans > 1 ? "s" : ""}
            </Pill>
          </button>
        </div>
      )}
      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-slate-500">Chargement…</p>}

      {data && (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <aside className="lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-1">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Chercher un savoir-faire…"
              className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            />
            {chapitres.map((c) => (
              <section key={c.chapitre} className="mb-4">
                <h2 className="px-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                  {c.chapitre} · {c.skills.length}
                </h2>
                <ul className="mt-1 space-y-0.5">
                  {c.skills.map((s) => (
                    <SkillLine key={s.id} s={s} active={open === s.id} onOpen={() => setOpen(s.id)} />
                  ))}
                </ul>
              </section>
            ))}
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <div className="text-xs font-bold text-slate-700">Nouveau savoir-faire</div>
              <select
                value={newChap}
                onChange={(e) => setNewChap(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
              >
                <option value="">Chapitre…</option>
                {data.chapitres.map((c) => (
                  <option key={c.chapitre} value={c.chapitre}>
                    {c.chapitre}
                  </option>
                ))}
              </select>
              <input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Libellé, par ex. « Calculer une valeur moyenne »"
                className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs"
              />
              <button
                disabled={!newChap || newLabel.trim().length < 3}
                onClick={() => void create()}
                className="mt-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-40"
              >
                Créer
              </button>
            </div>
          </aside>
          <section className="min-w-0 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            {open === "__a_classer" ? (
              <ToClassifyPanel key={matiere} matiere={matiere} onChanged={() => void load()} />
            ) : open ? (
              <DetailPanel id={open} matiere={matiere} onChanged={() => void load()} onOpen={setOpen} />
            ) : (
              <p className="text-sm text-slate-500">Choisis un savoir-faire à gauche pour le relire.</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
