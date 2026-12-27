"use client";

/**
 * Formulaire et liste des ajouts de l'admin (/admin/bibliotheque).
 *
 * Un PDF part en morceaux de 512 Ko (/api/admin/bibliotheque/envoi), puis
 * l'ajout est enregistré avec l'identifiant du fichier reçu. Rien n'appelle
 * l'IA : le PDF est seulement rangé et affiché.
 */
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  CONCOURS_AJOUT,
  LIBELLE_MATIERE_ANNALE,
  LIBELLE_SESSION,
  LIBELLE_TYPE,
  MAX_OCTETS,
  nomAnnale,
  titreAjout,
  type Ajout,
  type Etat,
  type FichierAjout,
  type FichierAnnale,
  type TypeAjout,
} from "@/lib/bibliotheque/ajouts";
import { CHAPTERS, COURSE_SUBJECTS, type CourseSubject } from "@/lib/bibliotheque/openCourses";
import { COMPETITIONS } from "@/lib/bibliotheque/olympiadPapers";
import type { PdfMatiere, PdfSession } from "@/lib/annales-pdf";

const champ =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm focus:border-indigo-500 focus:outline-none";
const etiquette = "text-xs font-bold text-slate-700";
const boutonPlein = "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50";
const boutonClair =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50";

type Emplacement = "fichier" | "sujet" | "corrige";

/** Les champs du formulaire, tous en texte (convertis par le serveur). */
type Champs = {
  titre: string;
  titre_ar: string;
  matiere: CourseSubject;
  chapitre: string;
  serie: string;
  pages: string;
  auteur: string;
  concours: string;
  annee: string;
  langue: string;
  source: string;
  matiere_annale: PdfMatiere;
  session: PdfSession;
  mention: string;
};

const ANNEE = String(new Date().getFullYear());

const CHAMPS_VIDES: Champs = {
  titre: "",
  titre_ar: "",
  matiere: "maths",
  chapitre: "",
  serie: "CD",
  pages: "",
  auteur: "",
  concours: "mauritanie",
  annee: ANNEE,
  langue: "FR",
  source: "",
  matiere_annale: "maths",
  session: "normale",
  mention: "",
};

const EMPLACEMENTS: Record<TypeAjout, { k: Emplacement; label: string; requis: boolean }[]> = {
  cours: [{ k: "fichier", label: "PDF du cours", requis: true }],
  olympiade: [
    { k: "sujet", label: "PDF du sujet", requis: true },
    { k: "corrige", label: "PDF du corrigé (facultatif)", requis: false },
  ],
  annale: [
    { k: "sujet", label: "PDF du sujet", requis: false },
    { k: "corrige", label: "PDF du corrigé", requis: false },
  ],
};

function mo(octets: number): string {
  return octets >= 1024 * 1024 ? `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(octets / 1024))} Ko`;
}

async function erreursDe(r: Response): Promise<string[]> {
  try {
    const j = (await r.json()) as { erreurs?: string[]; error?: string };
    return j.erreurs ?? (j.error ? [j.error] : [`Erreur ${r.status}.`]);
  } catch {
    return [r.status === 413 ? "Fichier refusé par le serveur : trop lourd." : `Erreur ${r.status}.`];
  }
}

class Echec extends Error {
  constructor(readonly erreurs: string[]) {
    super(erreurs.join(" "));
  }
}

/** Envoie un PDF en morceaux ; renvoie son identifiant sur le serveur. */
async function envoyerPdf(file: File, progres: (fait: number) => void): Promise<FichierAjout> {
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") throw new Echec([`« ${file.name} » n'est pas un PDF.`]);
  if (file.size > MAX_OCTETS) throw new Echec([`« ${file.name} » pèse ${mo(file.size)} : ${mo(MAX_OCTETS)} au plus.`]);
  const nom = /\.pdf$/i.test(file.name) ? file.name : `${file.name}.pdf`;
  const debut = await fetch("/api/admin/bibliotheque/envoi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ octets: file.size, nom }),
  });
  if (!debut.ok) throw new Echec(await erreursDe(debut));
  const { envoi, morceaux, taille_morceau } = (await debut.json()) as { envoi: string; morceaux: number; taille_morceau: number };
  for (let n = 0; n < morceaux; n++) {
    const part = file.slice(n * taille_morceau, Math.min(file.size, (n + 1) * taille_morceau));
    let r: Response | null = null;
    for (let essai = 0; essai < 3; essai++) {
      try {
        r = await fetch(`/api/admin/bibliotheque/envoi/${envoi}?n=${n}`, {
          method: "PUT",
          headers: { "Content-Type": "application/octet-stream" },
          body: part,
        });
        if (r.ok || r.status < 500) break;
      } catch {
        r = null; // réseau coupé : on réessaie
      }
    }
    if (!r) throw new Echec(["Connexion coupée pendant l'envoi : réessaie."]);
    if (!r.ok) throw new Echec(await erreursDe(r));
    progres((n + 1) / morceaux);
  }
  const fin = await fetch(`/api/admin/bibliotheque/envoi/${envoi}`, { method: "POST" });
  if (!fin.ok) throw new Echec(await erreursDe(fin));
  return ((await fin.json()) as { fichier: FichierAjout }).fichier;
}

function metaDepuis(type: TypeAjout, c: Champs): Record<string, unknown> {
  if (type === "cours") {
    return { type, titre: c.titre, matiere: c.matiere, chapitre: c.chapitre, serie: c.serie, pages: c.pages, auteur: c.auteur };
  }
  if (type === "olympiade") {
    return { type, titre: c.titre, titre_ar: c.titre_ar, concours: c.concours, annee: c.annee, langue: c.langue, source: c.source };
  }
  return {
    type,
    matiere: c.matiere_annale,
    serie: c.serie === "D" ? "D" : "C",
    annee: c.annee,
    session: c.session,
    mention: c.mention || null,
  };
}

function champsDepuis(e: Ajout): Champs {
  const c = { ...CHAMPS_VIDES };
  if (e.type === "cours") {
    Object.assign(c, { titre: e.titre, matiere: e.matiere, chapitre: e.chapitre, serie: e.serie, pages: e.pages ? String(e.pages) : "", auteur: e.auteur ?? "" });
  } else if (e.type === "olympiade") {
    Object.assign(c, { titre: e.titre, titre_ar: e.titre_ar ?? "", concours: e.concours, annee: String(e.annee), langue: e.langue, source: e.source ?? "" });
  } else {
    Object.assign(c, { matiere_annale: e.matiere, serie: e.serie, annee: String(e.annee), session: e.session, mention: e.mention ?? "" });
  }
  return c;
}

const lienAdmin = (f: FichierAjout) => `/api/admin/bibliotheque/fichier/${f.id}`;

function Erreurs({ liste }: { liste: string[] }) {
  if (!liste.length) return null;
  return (
    <ul className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
      {liste.map((e, i) => (
        <li key={i}>{e}</li>
      ))}
    </ul>
  );
}

// ── Formulaire ──────────────────────────────────────────────────────────────

function Formulaire({
  edition,
  onFini,
  onAnnuler,
}: {
  edition: Ajout | null;
  onFini: (e: Ajout, message: string) => void;
  onAnnuler: () => void;
}) {
  const [type, setType] = useState<TypeAjout>(edition?.type ?? "cours");
  const [c, setC] = useState<Champs>(edition ? champsDepuis(edition) : CHAMPS_VIDES);
  const [fichiers, setFichiers] = useState<Partial<Record<Emplacement, File>>>({});
  const [retirer, setRetirer] = useState<Partial<Record<Emplacement, boolean>>>({});
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [enCours, setEnCours] = useState<string | null>(null);

  const maj = (k: keyof Champs, v: string) => setC((x) => ({ ...x, [k]: v }));
  const chapitres = useMemo(() => CHAPTERS.filter((ch) => ch.subject === c.matiere), [c.matiere]);
  const actuel = (k: Emplacement): FichierAnnale | undefined =>
    edition ? ((edition as unknown as Record<string, FichierAnnale | undefined>)[k] ?? undefined) : undefined;

  async function enregistrer(etat: Etat) {
    setErreurs([]);
    try {
      const ids: Partial<Record<Emplacement, string | null>> = {};
      const noms: Partial<Record<Emplacement, string>> = {};
      for (const { k, label } of EMPLACEMENTS[type]) {
        const f = fichiers[k];
        if (f) {
          setEnCours(`Envoi de « ${f.name} »… 0 %`);
          const recu = await envoyerPdf(f, (p) => setEnCours(`Envoi de « ${f.name} »… ${Math.round(p * 100)} %`));
          ids[k] = recu.id;
          noms[k] = recu.nom;
        } else if (retirer[k] && actuel(k)) {
          ids[k] = null;
        } else if (!edition && EMPLACEMENTS[type].find((x) => x.k === k)?.requis) {
          throw new Echec([`${label} : choisis le fichier.`]);
        }
      }
      setEnCours(etat === "publie" ? "Publication…" : "Enregistrement…");
      const r = await fetch(edition ? `/api/admin/bibliotheque/${edition.id}` : "/api/admin/bibliotheque", {
        method: edition ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta: metaDepuis(type, c), etat, fichiers: ids, noms }),
      });
      if (!r.ok) throw new Echec(await erreursDe(r));
      const { entree } = (await r.json()) as { entree: Ajout };
      onFini(entree, etat === "publie" ? "Publié : les élèves le voient maintenant." : "Enregistré en brouillon.");
    } catch (e) {
      setErreurs(e instanceof Echec ? e.erreurs : ["Envoi impossible : vérifie la connexion et réessaie."]);
    } finally {
      setEnCours(null);
    }
  }

  const annaleMeta =
    type === "annale"
      ? {
          type: "annale" as const,
          matiere: c.matiere_annale,
          serie: (c.serie === "D" ? "D" : "C") as "C" | "D",
          annee: Number(c.annee) || 0,
          session: c.session,
          mention: (c.mention || null) as "nonofficiel" | "ressaisi" | null,
        }
      : null;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-slate-900">{edition ? `Modifier : ${titreAjout(edition)}` : "Ajouter un PDF"}</h2>
        {edition && (
          <button type="button" className={boutonClair} onClick={onAnnuler}>
            Annuler
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Type">
        {(Object.keys(LIBELLE_TYPE) as TypeAjout[]).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            disabled={!!edition && edition.type !== t}
            onClick={() => {
              setType(t);
              setFichiers({});
              if (t === "annale" && c.serie === "CD") maj("serie", "C");
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${type === t ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800"} disabled:opacity-40`}
          >
            {LIBELLE_TYPE[t]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {type === "cours" && (
          <>
            <label className="sm:col-span-2">
              <span className={etiquette}>Titre</span>
              <input className={champ} value={c.titre} onChange={(e) => maj("titre", e.target.value)} placeholder="Nombres complexes" />
            </label>
            <label>
              <span className={etiquette}>Matière</span>
              <select
                className={champ}
                value={c.matiere}
                onChange={(e) => setC((x) => ({ ...x, matiere: e.target.value as CourseSubject, chapitre: "" }))}
              >
                {COURSE_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label.fr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={etiquette}>Chapitre</span>
              <select className={champ} value={c.chapitre} onChange={(e) => maj("chapitre", e.target.value)}>
                <option value="">Choisis…</option>
                {chapitres.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.label.fr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={etiquette}>Série</span>
              <select className={champ} value={c.serie} onChange={(e) => maj("serie", e.target.value)}>
                <option value="CD">C et D</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </label>
            <label>
              <span className={etiquette}>Nombre de pages (facultatif)</span>
              <input className={champ} inputMode="numeric" value={c.pages} onChange={(e) => maj("pages", e.target.value)} />
            </label>
            <label className="sm:col-span-2">
              <span className={etiquette}>Auteur affiché (facultatif, BacUp sinon)</span>
              <input className={champ} value={c.auteur} onChange={(e) => maj("auteur", e.target.value)} placeholder="BacUp" />
            </label>
          </>
        )}

        {type === "olympiade" && (
          <>
            <label className="sm:col-span-2">
              <span className={etiquette}>Titre</span>
              <input className={champ} value={c.titre} onChange={(e) => maj("titre", e.target.value)} placeholder="Olympiade nationale, épreuve 7C" />
            </label>
            <label className="sm:col-span-2">
              <span className={etiquette}>Titre en arabe (facultatif)</span>
              <input className={champ} dir="rtl" value={c.titre_ar} onChange={(e) => maj("titre_ar", e.target.value)} />
            </label>
            <label>
              <span className={etiquette}>Concours</span>
              <select className={champ} value={c.concours} onChange={(e) => maj("concours", e.target.value)}>
                {COMPETITIONS.filter((x) => (CONCOURS_AJOUT as string[]).includes(x.id)).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label.fr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={etiquette}>Année</span>
              <input className={champ} inputMode="numeric" value={c.annee} onChange={(e) => maj("annee", e.target.value)} />
            </label>
            <label>
              <span className={etiquette}>Langue du sujet</span>
              <select className={champ} value={c.langue} onChange={(e) => maj("langue", e.target.value)}>
                <option value="FR">Français</option>
                <option value="AR">Arabe</option>
                <option value="EN">Anglais</option>
              </select>
            </label>
            <label>
              <span className={etiquette}>Source affichée (facultatif, BacUp sinon)</span>
              <input className={champ} value={c.source} onChange={(e) => maj("source", e.target.value)} placeholder="BacUp" />
            </label>
          </>
        )}

        {type === "annale" && (
          <>
            <label>
              <span className={etiquette}>Matière</span>
              <select className={champ} value={c.matiere_annale} onChange={(e) => maj("matiere_annale", e.target.value)}>
                {(Object.keys(LIBELLE_MATIERE_ANNALE) as PdfMatiere[]).map((m) => (
                  <option key={m} value={m}>
                    {LIBELLE_MATIERE_ANNALE[m]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={etiquette}>Série</span>
              <select className={champ} value={c.serie === "D" ? "D" : "C"} onChange={(e) => maj("serie", e.target.value)}>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </label>
            <label>
              <span className={etiquette}>Année</span>
              <input className={champ} inputMode="numeric" value={c.annee} onChange={(e) => maj("annee", e.target.value)} />
            </label>
            <label>
              <span className={etiquette}>Session</span>
              <select className={champ} value={c.session} onChange={(e) => maj("session", e.target.value)}>
                <option value="normale">{LIBELLE_SESSION.normale}</option>
                <option value="complementaire">{LIBELLE_SESSION.complementaire}</option>
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className={etiquette}>Mention montrée aux élèves</span>
              <select className={champ} value={c.mention} onChange={(e) => maj("mention", e.target.value)}>
                <option value="">Aucune (document officiel)</option>
                <option value="nonofficiel">« non officiel » (corrigé qui n&apos;est pas celui du jury)</option>
                <option value="ressaisi">« ressaisi » (sujet retapé, pas le scan de l&apos;original)</option>
              </select>
            </label>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:col-span-2">
              L&apos;annale s&apos;affiche en PDF dans « Mes annales », à son année et sa session, à côté de celles déjà en
              ligne. Elle n&apos;est pas découpée en exercices : la recherche écrite, la reconnaissance d&apos;une photo,
              les indices et la correction ne la connaissent pas. Nom donné au fichier :{" "}
              <code>{annaleMeta && annaleMeta.annee ? nomAnnale(annaleMeta, "sujet") : "…"}</code> (avec _2, _3… si ce nom
              est déjà pris).
            </p>
          </>
        )}

        {EMPLACEMENTS[type].map(({ k, label }) => {
          const deja = actuel(k);
          return (
            <div key={k} className="sm:col-span-2">
              <span className={etiquette}>{deja ? `${label} : remplacer (facultatif)` : label}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="mt-1 block w-full text-sm"
                onChange={(e) => setFichiers((x) => ({ ...x, [k]: e.target.files?.[0] }))}
              />
              {deja && (
                <p className="mt-1 text-xs text-slate-600">
                  Actuel :{" "}
                  <a className="text-indigo-700 underline" href={lienAdmin(deja)} target="_blank" rel="noreferrer">
                    {deja.nom}
                  </a>{" "}
                  ({mo(deja.octets)})
                  {k !== "fichier" && !(type === "olympiade" && k === "sujet") && (
                    <label className="ml-3 inline-flex items-center gap-1">
                      <input type="checkbox" checked={!!retirer[k]} onChange={(e) => setRetirer((x) => ({ ...x, [k]: e.target.checked }))} />
                      retirer ce fichier
                    </label>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-2 text-xs text-slate-500">PDF seulement, {mo(MAX_OCTETS)} au plus par fichier.</p>
      <div className="mt-3 space-y-2">
        <Erreurs liste={erreurs} />
        {enCours && <p className="text-sm font-semibold text-indigo-700">{enCours}</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={boutonPlein} disabled={!!enCours} onClick={() => enregistrer("publie")}>
          {edition?.etat === "publie" ? "Enregistrer (reste publié)" : "Publier"}
        </button>
        <button type="button" className={boutonClair} disabled={!!enCours} onClick={() => enregistrer("brouillon")}>
          {edition?.etat === "publie" ? "Enregistrer et retirer (brouillon)" : "Enregistrer en brouillon"}
        </button>
      </div>
    </section>
  );
}

// ── Liste ───────────────────────────────────────────────────────────────────

function details(e: Ajout): string {
  if (e.type === "cours") {
    const ch = CHAPTERS.find((x) => x.id === e.chapitre)?.label.fr ?? e.chapitre;
    const serie = e.serie === "CD" ? "C et D" : e.serie;
    return `${COURSE_SUBJECTS.find((s) => s.id === e.matiere)?.label.fr} · ${ch} · série ${serie}${e.pages ? ` · ${e.pages} p.` : ""}`;
  }
  if (e.type === "olympiade") {
    const conc = COMPETITIONS.find((x) => x.id === e.concours)?.label.fr ?? e.concours;
    return `${conc} · ${e.annee} · ${e.langue}${e.source ? ` · via ${e.source}` : ""}`;
  }
  return e.mention === "nonofficiel" ? "mention « non officiel »" : e.mention === "ressaisi" ? "mention « ressaisi »" : "document officiel";
}

function Ligne({
  e,
  occupe,
  onModifier,
  onAction,
}: {
  e: Ajout;
  occupe: boolean;
  onModifier: () => void;
  onAction: (e: Ajout, action: "publier" | "retirer" | "supprimer") => void;
}) {
  const fichiers: [string, FichierAnnale | undefined][] =
    e.type === "cours" ? [["PDF", e.fichier]] : [["Sujet", e.sujet], ["Corrigé", e.corrige]];
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${e.etat === "publie" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}
        >
          {e.etat === "publie" ? "Publié" : "Brouillon"}
        </span>
        <span className="font-bold text-slate-900">{titreAjout(e)}</span>
      </div>
      <p className="mt-1 text-xs text-slate-600">{details(e)}</p>
      <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
        {fichiers
          .filter(([, f]) => !!f)
          .map(([label, f]) => (
            <a key={label} className="text-indigo-700 underline" href={lienAdmin(f!)} target="_blank" rel="noreferrer">
              {label} ({mo(f!.octets)}){f!.public ? ` · ${f!.public}` : ""}
            </a>
          ))}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {e.etat === "publie" ? (
          <button type="button" className={boutonClair} disabled={occupe} onClick={() => onAction(e, "retirer")}>
            Retirer (brouillon)
          </button>
        ) : (
          <button type="button" className={boutonClair} disabled={occupe} onClick={() => onAction(e, "publier")}>
            Publier
          </button>
        )}
        <button type="button" className={boutonClair} disabled={occupe} onClick={onModifier}>
          Modifier
        </button>
        <button
          type="button"
          className={`${boutonClair} text-rose-700`}
          disabled={occupe}
          onClick={() => onAction(e, "supprimer")}
        >
          Supprimer
        </button>
      </div>
    </li>
  );
}

export function BibliothequeAdmin() {
  const [entrees, setEntrees] = useState<Ajout[] | null>(null);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [edition, setEdition] = useState<Ajout | null>(null);
  const [cle, setCle] = useState(0);
  const [occupe, setOccupe] = useState(false);

  const charger = useCallback(async () => {
    const r = await fetch("/api/admin/bibliotheque", { cache: "no-store" });
    if (!r.ok) {
      setErreurs(await erreursDe(r));
      return;
    }
    setEntrees(((await r.json()) as { entrees: Ajout[] }).entrees);
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function action(e: Ajout, quoi: "publier" | "retirer" | "supprimer") {
    if (quoi === "supprimer" && !window.confirm(`Supprimer « ${titreAjout(e)} » ? Les élèves ne le verront plus. Le fichier reste récupérable à la main dans la corbeille du serveur.`)) return;
    setOccupe(true);
    setErreurs([]);
    setMessage(null);
    try {
      const r =
        quoi === "supprimer"
          ? await fetch(`/api/admin/bibliotheque/${e.id}`, { method: "DELETE" })
          : await fetch(`/api/admin/bibliotheque/${e.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ etat: quoi === "publier" ? "publie" : "brouillon" }),
            });
      if (!r.ok) setErreurs(await erreursDe(r));
      else setMessage(quoi === "supprimer" ? "Supprimé." : quoi === "publier" ? "Publié : les élèves le voient maintenant." : "Retiré : repassé en brouillon.");
      await charger();
    } catch {
      setErreurs(["Action impossible : vérifie la connexion et réessaie."]);
    } finally {
      setOccupe(false);
    }
  }

  const groupes = useMemo(() => {
    const liste = [...(entrees ?? [])].sort((a, b) => b.modifie_le.localeCompare(a.modifie_le));
    return (Object.keys(LIBELLE_TYPE) as TypeAjout[]).map((t) => ({ t, items: liste.filter((e) => e.type === t) }));
  }, [entrees]);

  return (
    <>
      <Formulaire
        key={edition ? `e-${edition.id}-${cle}` : `n-${cle}`}
        edition={edition}
        onAnnuler={() => setEdition(null)}
        onFini={(_, m) => {
          setMessage(m);
          setEdition(null);
          setCle((n) => n + 1);
          void charger();
        }}
      />
      <div className="mt-4 space-y-2">
        <Erreurs liste={erreurs} />
        {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{message}</p>}
      </div>
      {entrees === null ? (
        <p className="mt-6 text-sm text-slate-500">Chargement…</p>
      ) : entrees.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">Rien d&apos;ajouté pour l&apos;instant.</p>
      ) : (
        groupes
          .filter((g) => g.items.length)
          .map((g) => (
            <section key={g.t} className="mt-8">
              <h2 className="text-lg font-extrabold text-slate-900">
                {g.t === "cours" ? "Cours" : g.t === "olympiade" ? "Olympiades" : "Annales"} ({g.items.length})
              </h2>
              <ul className="mt-3 space-y-3">
                {g.items.map((e) => (
                  <Ligne
                    key={e.id}
                    e={e}
                    occupe={occupe}
                    onModifier={() => {
                      setEdition(e);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    onAction={action}
                  />
                ))}
              </ul>
            </section>
          ))
      )}
    </>
  );
}
