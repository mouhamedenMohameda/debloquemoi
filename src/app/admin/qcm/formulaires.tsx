"use client";

/**
 * Formulaires de l'admin du « bac blanc du jour » : chaque champ montre
 * l'aperçu de ses formules, les erreurs du contrôle restent affichées au
 * formulaire et les confirmations passent par un seul message en bas de
 * l'écran (Toast.tsx), qui disparaît tout seul.
 */
import { useActionState, useEffect, useRef, useState, useTransition } from "react";

import { MathText } from "@/components/MathText";
import { MATIERES, NOMS_MATIERES, matiereDe, type ErreurFrequente, type ExerciceEcrit, type Filiere, type Matiere, type Niveau, type Qcm } from "@/lib/bac-blanc";
import {
  creerChapitreAction,
  enregistrerErreurAction,
  enregistrerExerciceAction,
  enregistrerQcmAction,
  majChapitreAction,
  supprimerChapitreAction,
  supprimerErreurAction,
  type EtatAction,
} from "./actions";
import { montrerToast } from "./Toast";

const VIDE: EtatAction = { ok: false, erreurs: [] };

const champ =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm focus:border-indigo-500 focus:outline-none";
const bouton = "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50";
const etiquette = "text-xs font-bold text-slate-700";

/** Erreurs du contrôle, gardées au formulaire ; la réussite part dans le message du bas. */
function Retour({ etat }: { etat: EtatAction }) {
  const dernier = useRef(etat);
  useEffect(() => {
    if (etat !== dernier.current && etat.ok && etat.message) montrerToast(etat.message);
    dernier.current = etat;
  }, [etat]);
  if (!etat.erreurs.length) return null;
  return (
    <ul className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
      {etat.erreurs.map((e, i) => (
        <li key={i}>{e}</li>
      ))}
    </ul>
  );
}

/**
 * Bouton qui lance une action du serveur (marquer relu, publier, supprimer…)
 * et dit le résultat dans le message du bas. `confirmer` : question posée
 * avant, pour ce qui ne se rattrape pas.
 */
export function ActionBouton({
  action,
  champs,
  label,
  className,
  confirmer,
}: {
  action: (fd: FormData) => Promise<EtatAction>;
  champs: Record<string, string | number>;
  label: string;
  className: string;
  confirmer?: string;
}) {
  const [enCours, demarrer] = useTransition();
  return (
    <button
      type="button"
      disabled={enCours}
      className={`${className} disabled:opacity-50`}
      onClick={() => {
        if (confirmer && !window.confirm(confirmer)) return;
        demarrer(async () => {
          const fd = new FormData();
          for (const [k, v] of Object.entries(champs)) fd.set(k, String(v));
          try {
            const r = await action(fd);
            if (r.ok) montrerToast(r.message ?? "Enregistré.");
            else montrerToast(r.erreurs.join(" ") || "Échec.", "erreur");
          } catch {
            montrerToast("Le serveur n'a pas répondu. Réessaie.", "erreur");
          }
        });
      }}
    >
      {enCours ? "…" : label}
    </button>
  );
}

function Series({ filieres }: { filieres: Filiere[] }) {
  return (
    <div className="flex gap-4 text-sm">
      {(["C", "D"] as const).map((f) => (
        <label key={f} className="flex items-center gap-1.5">
          <input type="checkbox" name={`serie_${f}`} defaultChecked={filieres.includes(f)} /> Bac {f}
        </label>
      ))}
    </div>
  );
}

function ChoixMatiere({ matiere }: { matiere: Matiere }) {
  return (
    <div className="flex gap-4 text-sm">
      {MATIERES.map((m) => (
        <label key={m} className="flex items-center gap-1.5">
          <input type="radio" name="matiere" value={m} defaultChecked={matiere === m} /> {NOMS_MATIERES[m]}
        </label>
      ))}
    </div>
  );
}

/** Zone de texte avec l'aperçu des formules ($…$) en dessous. */
function TexteMaths({
  name,
  label,
  defaut,
  lignes = 3,
  aide,
}: {
  name: string;
  label: string;
  defaut?: string;
  lignes?: number;
  aide?: string;
}) {
  const [v, setV] = useState(defaut ?? "");
  return (
    <div>
      <label className="text-xs font-bold text-slate-700">{label}</label>
      {aide && <p className="text-[11px] text-slate-500">{aide}</p>}
      <textarea name={name} rows={lignes} value={v} onChange={(e) => setV(e.target.value)} className={`${champ} font-mono`} />
      {v.trim() && (
        <div className="mt-1 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <MathText text={v} />
        </div>
      )}
    </div>
  );
}

// ─── Chapitres ───────────────────────────────────────────────────────────

export function NouveauChapitreForm() {
  const [etat, action, enCours] = useActionState(creerChapitreAction, VIDE);
  return (
    <form action={action} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-base font-bold text-slate-900">Ajouter un chapitre</h2>
      <Retour etat={etat} />
      <input name="nom" placeholder="Nom du chapitre (ex. Suites numériques)" className={champ} />
      <ChoixMatiere matiere="maths" />
      <Series filieres={["C", "D"]} />
      <p className="text-xs text-slate-500">
        Le chapitre reste en brouillon, invisible pour les élèves, jusqu&apos;à ce que tu le publies.
      </p>
      <button disabled={enCours} className={bouton}>
        Créer le chapitre
      </button>
    </form>
  );
}

export function ChapitreForm({
  chapitre,
}: {
  chapitre: { id: string; nom: string; matiere?: Matiere; filieres: Filiere[]; ordre: number; niveaux: Record<Niveau, { titre: string; description: string }> };
}) {
  const [etat, action, enCours] = useActionState(majChapitreAction, VIDE);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="chapitre" value={chapitre.id} />
      <Retour etat={etat} />
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
        <div>
          <label className={etiquette}>Nom du chapitre</label>
          <input name="nom" defaultValue={chapitre.nom} className={champ} />
        </div>
        <div>
          <label className={etiquette}>Place dans la liste</label>
          <input name="ordre" type="number" defaultValue={chapitre.ordre} className={champ} />
        </div>
      </div>
      <div>
        <p className={etiquette}>Matière</p>
        <ChoixMatiere matiere={matiereDe(chapitre)} />
      </div>
      <div>
        <p className={etiquette}>Au programme de</p>
        <Series filieres={chapitre.filieres} />
      </div>
      <div className="space-y-3">
        {([1, 2, 3, 4, 5] as Niveau[]).map((n) => (
          <fieldset key={n} className="rounded-xl border border-slate-200 p-3">
            <legend className="px-1 text-xs font-bold text-slate-600">Niveau {n}</legend>
            <label className={etiquette}>Titre court</label>
            <input name={`niveau_${n}_titre`} defaultValue={chapitre.niveaux[n].titre} className={champ} />
            <label className={`${etiquette} mt-2 block`}>Ce que l&apos;élève travaille à ce niveau</label>
            <textarea
              name={`niveau_${n}_description`}
              defaultValue={chapitre.niveaux[n].description}
              rows={2}
              className={champ}
            />
          </fieldset>
        ))}
      </div>
      <button disabled={enCours} className={bouton}>
        Enregistrer les réglages
      </button>
    </form>
  );
}

export function SupprimerChapitreForm({ id }: { id: string }) {
  const [etat, action, enCours] = useActionState(supprimerChapitreAction, VIDE);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="chapitre" value={id} />
      <Retour etat={etat} />
      <p className="text-sm text-slate-600">
        Pour supprimer ce chapitre, écris <code className="font-mono">{id}</code> puis valide. Le fichier est gardé dans
        la corbeille du serveur.
      </p>
      <div className="flex gap-2">
        <input name="confirmation" className={`${champ} max-w-xs`} />
        <button disabled={enCours} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white">
          Supprimer
        </button>
      </div>
    </form>
  );
}

// ─── Erreurs fréquentes ──────────────────────────────────────────────────

export function ErreurForm({ chapitre, erreur }: { chapitre: string; erreur?: ErreurFrequente }) {
  const [etat, action, enCours] = useActionState(enregistrerErreurAction, VIDE);
  // Après un ajout, les champs se vident pour la suivante.
  const [cle, setCle] = useState(0);
  const vu = useRef(etat);
  useEffect(() => {
    if (etat !== vu.current && etat.ok && !erreur) setCle((k) => k + 1);
    vu.current = etat;
  }, [etat, erreur]);
  return (
    <form action={action} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
      <input type="hidden" name="chapitre" value={chapitre} />
      <input type="hidden" name="id" value={erreur?.id ?? ""} />
      <Retour etat={etat} />
      <div key={cle} className="space-y-2">
        <div>
          <label className={etiquette}>L&apos;erreur, en une ligne</label>
          <input name="nom" defaultValue={erreur?.nom} placeholder="ex. Oublier que le reste est positif" className={champ} />
        </div>
        <TexteMaths
          name="conseil"
          label="Le conseil montré à l'élève"
          defaut={erreur?.conseil}
          lignes={3}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button disabled={enCours} className={bouton}>
          {erreur ? "Enregistrer" : "Ajouter l'erreur"}
        </button>
        {erreur && (
          <>
            <ActionBouton
              action={supprimerErreurAction}
              champs={{ chapitre, id: erreur.id }}
              label="Supprimer"
              confirmer={`Supprimer l'erreur « ${erreur.nom} » ?`}
              className="text-sm font-semibold text-rose-600 hover:underline"
            />
            <code className="ml-auto font-mono text-[11px] text-slate-400" title="Code utilisé dans les questions">
              {erreur.id}
            </code>
          </>
        )}
      </div>
    </form>
  );
}

// ─── QCM ─────────────────────────────────────────────────────────────────

export function QcmForm({
  chapitre,
  erreurs,
  qcm,
  niveau,
}: {
  chapitre: string;
  erreurs: ErreurFrequente[];
  qcm?: Qcm;
  niveau: Niveau;
}) {
  const [etat, action, enCours] = useActionState(enregistrerQcmAction, VIDE);
  const juste0 = qcm ? Math.max(0, qcm.choix.findIndex((c) => c.juste)) : 0;
  const [juste, setJuste] = useState(juste0);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="chapitre" value={chapitre} />
      <input type="hidden" name="id" value={qcm?.id ?? ""} />
      <input type="hidden" name="juste" value={juste} />
      <Retour etat={etat} />
      <div>
        <label className="text-xs font-bold text-slate-700">Niveau</label>
        <select name="niveau" defaultValue={qcm?.niveau ?? niveau} className={`${champ} max-w-xs`}>
          <option value={1}>1 · Cours</option>
          <option value={2}>2 · Méthode</option>
          <option value={3}>3 · Exemple corrigé</option>
          <option value={4}>4 · Type bac D</option>
          <option value={5}>5 · Type bac C</option>
        </select>
      </div>
      <TexteMaths name="enonce" label="Énoncé" defaut={qcm?.enonce} lignes={4} aide="Les formules entre $…$, comme $z = 1 + i$." />
      <div className="space-y-3">
        <p className="text-xs font-bold text-slate-700">4 réponses proposées : coche la bonne, et pour chaque fausse l&apos;erreur qu&apos;elle piège</p>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`rounded-xl border p-3 ${i === juste ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
            <label className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-700">
              <input type="radio" checked={i === juste} onChange={() => setJuste(i)} /> Bonne réponse
            </label>
            <TexteMaths name={`choix_${i}`} label={`Réponse ${i + 1}`} defaut={qcm?.choix[i]?.texte} lignes={1} />
            {i !== juste && (
              <select name={`erreur_${i}`} defaultValue={qcm?.choix[i]?.erreur ?? ""} className={`${champ} mt-2`}>
                <option value="">Erreur piégée…</option>
                {erreurs.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.id} · {e.nom}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      <TexteMaths name="explication" label="Explication montrée après la réponse" defaut={qcm?.explication} lignes={4} />
      <div>
        <label className="text-xs font-bold text-slate-700">Source (annale), facultatif</label>
        <input name="source" defaultValue={qcm?.source} placeholder="ex. bac-c-2019-sn-math-ex2, question 3" className={champ} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="relu" defaultChecked={qcm?.relu} /> Relue : je l&apos;ai vérifiée, les élèves peuvent la voir
      </label>
      <button disabled={enCours} className={bouton}>
        Enregistrer la question
      </button>
    </form>
  );
}

// ─── Exercices sur papier ────────────────────────────────────────────────

export function ExerciceForm({ chapitre, exercice }: { chapitre: string; exercice?: ExerciceEcrit }) {
  const [etat, action, enCours] = useActionState(enregistrerExerciceAction, VIDE);
  const [lignes, setLignes] = useState(
    exercice?.bareme.length ? exercice.bareme.map((_, i) => i) : [0, 1, 2],
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="chapitre" value={chapitre} />
      <input type="hidden" name="id" value={exercice?.id ?? ""} />
      <Retour etat={etat} />
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <div>
          <label className="text-xs font-bold text-slate-700">Titre</label>
          <input name="titre" defaultValue={exercice?.titre} className={champ} />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">Difficulté</label>
          <select name="difficulte" defaultValue={exercice?.difficulte ?? 1} className={champ}>
            <option value={1}>1 · début de chapitre</option>
            <option value={2}>2 · bac D</option>
            <option value={3}>3 · bac C</option>
          </select>
        </div>
      </div>
      <TexteMaths name="enonce" label="Énoncé" defaut={exercice?.enonce} lignes={6} />
      <TexteMaths name="corrige" label="Corrigé" defaut={exercice?.corrige} lignes={8} />
      <div>
        <p className="text-xs font-bold text-slate-700">Barème (l&apos;élève coche ce qu&apos;il a réussi)</p>
        <div className="mt-1 space-y-2">
          {lignes.map((k) => {
            const c = exercice?.bareme[k];
            return (
              <div key={k} className="grid gap-2 sm:grid-cols-[6rem_1fr_5rem_auto]">
                <input name="bareme_question" defaultValue={c?.question} placeholder="Question" className={champ} />
                <input name="bareme_critere" defaultValue={c?.critere} placeholder="Ce qui rapporte les points" className={champ} />
                <input name="bareme_points" type="number" step="0.25" defaultValue={c?.points} placeholder="Pts" className={champ} />
                <button
                  type="button"
                  onClick={() => setLignes((l) => l.filter((x) => x !== k))}
                  className="text-xs font-semibold text-rose-600"
                >
                  Retirer
                </button>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setLignes((l) => [...l, Math.max(100, ...l) + 1])}
          className="mt-2 text-xs font-bold text-indigo-600"
        >
          + Ajouter une ligne
        </button>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-700">Source (annale), facultatif</label>
        <input name="source" defaultValue={exercice?.source} className={champ} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="relu" defaultChecked={exercice?.relu} /> Relu : je l&apos;ai vérifié, les élèves peuvent le voir
      </label>
      <button disabled={enCours} className={bouton}>
        Enregistrer l&apos;exercice
      </button>
    </form>
  );
}
