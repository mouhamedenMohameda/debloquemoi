"use client";

/**
 * Écran « Bac blanc du jour » (bêta).
 *
 * - Chaque jour, par chapitre : 3 QCM tirés au niveau de l'élève, plus les
 *   questions ratées qui reviennent (J+2, J+7). 2 bonnes sur 3, deux séances
 *   de suite : niveau suivant.
 * - Tous les 2 jours : 3 exercices à faire sur papier, puis autocorrection
 *   avec le barème → note sur 20.
 * - Progression : score de maîtrise, erreurs qui reviennent, résumé de la
 *   semaine à copier pour un parent.
 *
 * La progression est gardée sur l'appareil (localStorage), par compte.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { MathText } from "@/components/MathText";
import {
  ajouterJours,
  ecritsDus,
  enregistrerAutocorrection,
  erreursQuiReviennent,
  etatInitial,
  jourDe,
  melanger,
  repondre,
  resumeSemaine,
  rngDepuis,
  scoreMaitrise,
  seanceDuJour,
  serieEcriteDuJour,
  texteResumeParent,
  totalBareme,
  type ChapitreBanque,
  type EtatChapitre,
  type Niveau,
  type Qcm,
  type ReponseQcm,
} from "@/lib/bac-blanc";

type Etats = Record<string, EtatChapitre>;
type Vue = "accueil" | "seance" | "ecrits" | "progres";

const cle = (userId: number) => `bacup.bacblanc.v1.${userId}`;

function charger(userId: number): Etats {
  try {
    const brut = window.localStorage.getItem(cle(userId));
    return brut ? (JSON.parse(brut) as Etats) : {};
  } catch {
    return {};
  }
}

function sauver(userId: number, etats: Etats) {
  try {
    window.localStorage.setItem(cle(userId), JSON.stringify(etats));
  } catch {
    /* stockage plein ou indisponible : la séance reste en mémoire */
  }
}

export default function EntrainementClient({
  userId,
  chapitres,
  apercu,
}: {
  userId: number;
  chapitres: ChapitreBanque[];
  /** Mode admin : toute la banque, y compris les questions pas encore relues. */
  apercu: boolean;
}) {
  const [etats, setEtats] = useState<Etats | null>(null);
  const [chapitreId, setChapitreId] = useState(chapitres[0]?.id ?? "");
  const [vue, setVue] = useState<Vue>("accueil");
  const jour = useMemo(() => jourDe(new Date()), []);

  useEffect(() => {
    setEtats(charger(userId));
  }, [userId]);

  const ch = chapitres.find((c) => c.id === chapitreId) ?? chapitres[0];
  if (!ch) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center text-slate-600">
        Aucune question n&apos;est encore prête.
      </main>
    );
  }
  if (!etats) {
    return <main className="mx-auto max-w-xl px-4 py-16 text-center text-slate-500">Chargement…</main>;
  }

  const etat = etats[ch.id] ?? etatInitial(ch.id);
  const maj = (e: EtatChapitre) => {
    const suivants = { ...etats, [ch.id]: e };
    setEtats(suivants);
    sauver(userId, suivants);
  };

  return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-6">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="text-sm font-semibold text-indigo-600 hover:underline">
          ← Accueil
        </Link>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Bêta</span>
      </div>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Bac blanc du jour</h1>
      {apercu && (
        <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Aperçu admin : toutes les questions sont tirées, y compris celles qui ne sont pas encore relues.
        </p>
      )}

      {vue === "accueil" && (
        <Accueil
          chapitres={chapitres}
          etats={etats}
          jour={jour}
          choisir={(id, v) => {
            setChapitreId(id);
            setVue(v);
          }}
        />
      )}
      {vue === "seance" && <SeanceVue ch={ch} etat={etat} jour={jour} maj={maj} retour={() => setVue("accueil")} />}
      {vue === "ecrits" && <EcritsVue ch={ch} etat={etat} jour={jour} maj={maj} retour={() => setVue("accueil")} />}
      {vue === "progres" && <ProgresVue ch={ch} etat={etat} jour={jour} retour={() => setVue("accueil")} />}
    </main>
  );
}

// ─── Accueil : un bloc par chapitre ─────────────────────────────────────

function Accueil({
  chapitres,
  etats,
  jour,
  choisir,
}: {
  chapitres: ChapitreBanque[];
  etats: Etats;
  jour: string;
  choisir: (id: string, v: Vue) => void;
}) {
  return (
    <div className="mt-5 space-y-4">
      <p className="text-sm text-slate-600">
        Chaque jour : 3 questions par chapitre, de plus en plus difficiles. Tous les 2 jours : 3 exercices à faire sur
        papier, que tu corriges toi-même avec le barème.
      </p>
      {chapitres.map((ch) => {
        const e = etats[ch.id] ?? etatInitial(ch.id);
        const seance = e.seances.find((s) => s.jour === jour);
        const faite = !!seance?.terminee && seance.reponses.length >= seance.qcmIds.length + seance.rappelIds.length;
        const serie = e.ecrits.find((s) => s.jour === jour);
        const papierDu = ecritsDus(e, jour) || (!!serie && serie.note === undefined);
        return (
          <section key={ch.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">{ch.nom}</h2>
              <span className="text-xs font-semibold text-slate-500">Maîtrise {scoreMaitrise(e)}/100</span>
            </div>
            <p className="text-sm text-slate-600">
              {e.niveau5Valide
                ? "Chapitre validé jusqu'au niveau 5. On continue pour l'entretenir."
                : `Niveau ${e.niveau} sur 5 : ${ch.niveaux[e.niveau].titre}`}
            </p>
            <Barre niveau={e.niveau} valide={e.niveau5Valide} />
            <div className="mt-3 grid gap-2">
              <button
                type="button"
                onClick={() => choisir(ch.id, "seance")}
                className="press rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white"
              >
                {faite ? "Revoir la séance du jour ✓" : seance ? "Reprendre la séance du jour" : "Commencer les 3 questions du jour"}
              </button>
              {ch.exercices.length > 0 && (
                <button
                  type="button"
                  onClick={() => choisir(ch.id, "ecrits")}
                  className={`press rounded-xl border px-3 py-2.5 text-sm font-bold ${
                    papierDu ? "border-amber-300 bg-amber-50 text-amber-900" : "border-slate-200 text-slate-700"
                  }`}
                >
                  {papierDu ? "3 exercices sur papier à faire" : "Exercices sur papier (prochains dans 2 jours)"}
                </button>
              )}
              <button
                type="button"
                onClick={() => choisir(ch.id, "progres")}
                className="press rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-700"
              >
                Ma progression et le résumé pour les parents
              </button>
            </div>
          </section>
        );
      })}
      <p className="text-xs text-slate-500">Ta progression est gardée sur cet appareil.</p>
    </div>
  );
}

function Barre({ niveau, valide }: { niveau: Niveau; valide: boolean }) {
  return (
    <div className="mt-2 flex gap-1" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-2 flex-1 rounded-full ${
            valide || n < niveau ? "bg-emerald-500" : n === niveau ? "bg-indigo-400" : "bg-slate-200"
          }`}
        />
      ))}
    </div>
  );
}

// ─── Séance de QCM ──────────────────────────────────────────────────────

function SeanceVue({
  ch,
  etat,
  jour,
  maj,
  retour,
}: {
  ch: ChapitreBanque;
  etat: EtatChapitre;
  jour: string;
  maj: (e: EtatChapitre) => void;
  retour: () => void;
}) {
  // Crée la séance du jour au premier affichage.
  const existe = etat.seances.some((s) => s.jour === jour);
  useEffect(() => {
    if (!existe) maj(seanceDuJour(etat, ch, jour).etat);
  }, [existe]); // seulement quand la séance du jour manque

  const [dernierPassage, setDernierPassage] = useState<Niveau | "valide" | null>(null);
  const [vue, setVue] = useState<string | null>(null);

  const seance = etat.seances.find((s) => s.jour === jour);
  if (!seance) return <p className="mt-6 text-sm text-slate-500">Préparation des questions…</p>;

  const ordre = [...seance.qcmIds, ...seance.rappelIds];
  const reponses = new Map(seance.reponses.map((r) => [r.qcmId, r]));
  const enCours = vue ?? ordre.find((id) => !reponses.has(id)) ?? null;
  const index = enCours ? ordre.indexOf(enCours) : ordre.length;
  const q = enCours ? ch.qcm.find((x) => x.id === enCours) : undefined;
  const bonnes = seance.reponses.filter((r) => !r.rappel && r.juste).length;

  return (
    <div className="mt-4">
      <button type="button" onClick={retour} className="text-sm font-semibold text-indigo-600 hover:underline">
        ← {ch.nom}
      </button>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Niveau {seance.niveau} : {ch.niveaux[seance.niveau].titre}
      </p>
      <div className="mt-2 flex gap-1">
        {ordre.map((id) => {
          const r = reponses.get(id);
          return (
            <span
              key={id}
              className={`h-1.5 flex-1 rounded-full ${
                r ? (r.juste ? "bg-emerald-500" : "bg-rose-400") : id === enCours ? "bg-indigo-400" : "bg-slate-200"
              }`}
            />
          );
        })}
      </div>

      {q ? (
        <Question
          key={q.id}
          q={q}
          ch={ch}
          jour={jour}
          numero={index + 1}
          total={ordre.length}
          rappel={seance.rappelIds.includes(q.id)}
          reponse={reponses.get(q.id)}
          repondre={(texte) => {
            const r = repondre(etat, ch, jour, q.id, texte);
            if (r.passage) setDernierPassage(r.passage);
            setVue(q.id);
            maj(r.etat);
          }}
          suivant={() => setVue(ordre.slice(index + 1).find((id) => !reponses.has(id)) ?? "__fin")}
        />
      ) : (
        <Bilan
          ch={ch}
          etat={etat}
          bonnes={bonnes}
          sur={seance.qcmIds.length}
          passage={dernierPassage}
          retour={retour}
        />
      )}
    </div>
  );
}

function Question({
  q,
  ch,
  jour,
  numero,
  total,
  rappel,
  reponse,
  repondre: choisir,
  suivant,
}: {
  q: Qcm;
  ch: ChapitreBanque;
  jour: string;
  numero: number;
  total: number;
  rappel: boolean;
  reponse?: ReponseQcm;
  repondre: (texte: string) => void;
  suivant: () => void;
}) {
  // Ordre des choix mélangé, mais stable pour une question et un jour donnés.
  const choix = useMemo(() => melanger(q.choix, rngDepuis(`${q.id}|${jour}`)), [q, jour]);
  const erreur = reponse?.erreur ? ch.erreurs.find((e) => e.id === reponse.erreur) : undefined;

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold text-slate-500">
        Question {numero} sur {total}
        {rappel && <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-violet-800">Rappel d&apos;une erreur</span>}
      </p>
      <div className="mt-2">
        <MathText text={q.enonce} />
      </div>
      <div className="mt-3 space-y-2">
        {choix.map((c, i) => {
          const choisi = reponse?.choix === c.texte;
          const style = !reponse
            ? "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer"
            : c.juste
              ? "border-emerald-400 bg-emerald-50"
              : choisi
                ? "border-rose-400 bg-rose-50"
                : "border-slate-200 bg-white opacity-60";
          return (
            <div
              key={i}
              role="button"
              tabIndex={reponse ? -1 : 0}
              aria-disabled={!!reponse}
              onClick={() => !reponse && choisir(c.texte)}
              onKeyDown={(ev) => {
                if (!reponse && (ev.key === "Enter" || ev.key === " ")) {
                  ev.preventDefault();
                  choisir(c.texte);
                }
              }}
              className={`flex gap-2 rounded-xl border px-3 py-2 text-left text-sm ${style}`}
            >
              <span className="font-bold text-slate-500">{String.fromCharCode(65 + i)}.</span>
              <div className="min-w-0 flex-1">
                <MathText text={c.texte} />
              </div>
            </div>
          );
        })}
      </div>

      {reponse && (
        <div className="mt-4 space-y-3">
          {reponse.juste ? (
            <p className="text-sm font-bold text-emerald-700">Bonne réponse.</p>
          ) : (
            <div className="rounded-xl bg-rose-50 px-3 py-2">
              <p className="text-sm font-bold text-rose-800">
                Erreur fréquente : {erreur?.nom ?? "réponse fausse"}
              </p>
              {erreur?.conseil && (
                <div className="text-sm text-rose-900">
                  <MathText text={erreur.conseil} />
                </div>
              )}
              <p className="mt-1 text-xs text-rose-700">
                Cette question reviendra le {dateCourte(ajouterJours(jour, 2))} puis le {dateCourte(ajouterJours(jour, 7))}.
              </p>
            </div>
          )}
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm">
            <MathText text={q.explication} />
          </div>
          <button
            type="button"
            onClick={suivant}
            className="press w-full rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white"
          >
            Continuer
          </button>
        </div>
      )}
    </div>
  );
}

function Bilan({
  ch,
  etat,
  bonnes,
  sur,
  passage,
  retour,
}: {
  ch: ChapitreBanque;
  etat: EtatChapitre;
  bonnes: number;
  sur: number;
  passage: Niveau | "valide" | null;
  retour: () => void;
}) {
  let message: string;
  if (passage === "valide") message = "Bravo, tu as validé le niveau 5 : le chapitre est maîtrisé. On continue pour l'entretenir.";
  else if (passage) message = `Bravo, tu passes au niveau ${passage} : ${ch.niveaux[passage].titre}. Les questions de demain seront plus difficiles.`;
  else if (bonnes >= 2)
    message =
      etat.reussitesDeSuite >= 1
        ? "Séance réussie. Encore une séance réussie demain et tu passes au niveau suivant."
        : "Séance réussie.";
  else message = "Séance pas encore réussie : demain, de nouvelles questions du même niveau.";
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <p className="text-3xl font-extrabold text-slate-900">
        {bonnes}/{sur}
      </p>
      <p className="mt-2 text-sm text-slate-700">{message}</p>
      <p className="mt-1 text-xs text-slate-500">Maîtrise du chapitre : {scoreMaitrise(etat)}/100</p>
      <button
        type="button"
        onClick={retour}
        className="press mt-4 w-full rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white"
      >
        Retour
      </button>
    </div>
  );
}

// ─── Exercices sur papier ───────────────────────────────────────────────

function EcritsVue({
  ch,
  etat,
  jour,
  maj,
  retour,
}: {
  ch: ChapitreBanque;
  etat: EtatChapitre;
  jour: string;
  maj: (e: EtatChapitre) => void;
  retour: () => void;
}) {
  const serieDuJour = etat.ecrits.find((s) => s.jour === jour);
  // Dernière série pas encore notée (si l'élève revient un autre jour).
  const aNoter = [...etat.ecrits].reverse().find((s) => s.note === undefined);
  const serie = serieDuJour ?? aNoter;
  const dus = ecritsDus(etat, jour);
  const [corrige, setCorrige] = useState(false);
  const [points, setPoints] = useState<Record<string, number[]>>({});

  const derniere = etat.ecrits[etat.ecrits.length - 1];
  if (!serie) {
    return (
      <div className="mt-4">
        <button type="button" onClick={retour} className="text-sm font-semibold text-indigo-600 hover:underline">
          ← {ch.nom}
        </button>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {dus ? (
            <>
              <p className="text-sm text-slate-700">
                3 exercices à faire sur une feuille, comme au bac. Prends ton temps, puis reviens ici pour te corriger
                avec le barème.
              </p>
              <button
                type="button"
                onClick={() => maj(serieEcriteDuJour(etat, ch, jour).etat)}
                className="press mt-3 w-full rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white"
              >
                Voir les 3 exercices
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-700">
              Prochains exercices sur papier le {dateCourte(ajouterJours(derniere?.jour ?? jour, 2))}.
              {derniere?.note !== undefined && ` Dernière note : ${derniere.note}/20.`}
            </p>
          )}
        </div>
      </div>
    );
  }

  const exercices = serie.exerciceIds.map((id) => ch.exercices.find((e) => e.id === id)).filter((e): e is NonNullable<typeof e> => !!e);
  const note = serie.note;

  return (
    <div className="mt-4">
      <button type="button" onClick={retour} className="text-sm font-semibold text-indigo-600 hover:underline">
        ← {ch.nom}
      </button>
      <p className="mt-1 text-xs text-slate-500">Série du {dateCourte(serie.jour)}</p>
      {note !== undefined && (
        <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
          Ta note : {note}/20. Prochaine série le {dateCourte(ajouterJours(serie.jour, 2))}.
        </p>
      )}
      <div className="mt-3 space-y-4">
        {exercices.map((e, n) => (
          <section key={e.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="font-bold text-slate-900">
              Exercice {n + 1} : {e.titre}{" "}
              <span className="text-xs font-semibold text-slate-500">({totalBareme(e)} points)</span>
            </h2>
            <div className="mt-2">
              <MathText text={e.enonce} copie />
            </div>
            {(corrige || note !== undefined) && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Corrigé</p>
                <MathText text={e.corrige} />
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">Ta note, critère par critère</p>
                <ul className="mt-1 space-y-2">
                  {e.bareme.map((c, i) => {
                    const valeur = (serie.points ?? points)[e.id]?.[i] ?? 0;
                    const options = [0, c.points / 2, c.points];
                    return (
                      <li key={i} className="text-sm">
                        <p className="text-slate-700">
                          <span className="font-semibold">{c.question}</span> · {c.critere}
                        </p>
                        <div className="mt-1 flex gap-1">
                          {options.map((v) => (
                            <button
                              key={v}
                              type="button"
                              disabled={note !== undefined}
                              onClick={() =>
                                setPoints((p) => {
                                  const ligne = [...(p[e.id] ?? e.bareme.map(() => 0))];
                                  ligne[i] = v;
                                  return { ...p, [e.id]: ligne };
                                })
                              }
                              className={`rounded-lg border px-2 py-1 text-xs font-bold ${
                                valeur === v ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 text-slate-700"
                              }`}
                            >
                              {v === 0 ? "0" : v === c.points ? `${v} (tout)` : `${v} (moitié)`}
                            </button>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>
      {note === undefined &&
        (corrige ? (
          <button
            type="button"
            onClick={() => maj(enregistrerAutocorrection(etat, ch, serie.jour, points))}
            className="press mt-4 w-full rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white"
          >
            Enregistrer ma note
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCorrige(true)}
            className="press mt-4 w-full rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white"
          >
            J&apos;ai fini sur papier : voir le corrigé et me noter
          </button>
        ))}
    </div>
  );
}

// ─── Progression et résumé pour les parents ─────────────────────────────

function ProgresVue({
  ch,
  etat,
  jour,
  retour,
}: {
  ch: ChapitreBanque;
  etat: EtatChapitre;
  jour: string;
  retour: () => void;
}) {
  const [prenom, setPrenom] = useState("");
  const [copie, setCopie] = useState(false);
  const resume = resumeSemaine(etat, ch, jour);
  const texte = texteResumeParent(resume, ch, prenom);
  const erreurs = erreursQuiReviennent(etat, ch, ajouterJours(jour, -27), jour);
  const notes = etat.ecrits.filter((e) => e.note !== undefined);

  return (
    <div className="mt-4 space-y-4">
      <button type="button" onClick={retour} className="text-sm font-semibold text-indigo-600 hover:underline">
        ← {ch.nom}
      </button>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-4xl font-extrabold text-slate-900">
          {scoreMaitrise(etat)}
          <span className="text-lg text-slate-500">/100</span>
        </p>
        <p className="text-sm text-slate-600">
          Maîtrise du chapitre : 70 % pour les QCM (niveaux validés et réussite récente), 30 % pour les exercices sur
          papier.
        </p>
        <Barre niveau={etat.niveau} valide={etat.niveau5Valide} />
        <ul className="mt-3 space-y-1 text-sm text-slate-700">
          {etat.passages.map((p, i) => (
            <li key={i}>
              Niveau {p.niveau} {p.niveau === 5 && etat.niveau5Valide && i === etat.passages.length - 1 ? "validé" : "atteint"} le{" "}
              {dateCourte(p.jour)}
            </li>
          ))}
          {notes.length > 0 && (
            <li>Notes sur papier : {notes.map((n) => `${n.note}/20 (${dateCourte(n.jour)})`).join(", ")}</li>
          )}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-bold text-slate-900">Erreurs qui reviennent (4 dernières semaines)</h2>
        {erreurs.length === 0 ? (
          <p className="mt-1 text-sm text-slate-600">Aucune erreur faite deux fois pour l&apos;instant.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {erreurs.map((e) => (
              <li key={e.erreur.id} className="rounded-xl bg-rose-50 px-3 py-2 text-sm">
                <p className="font-bold text-rose-800">
                  {e.erreur.nom} · {e.fois} fois
                </p>
                <MathText text={e.erreur.conseil} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-bold text-slate-900">Résumé de la semaine pour les parents</h2>
        <label className="mt-2 block text-xs font-semibold text-slate-600">
          Ton prénom (facultatif)
          <input
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          />
        </label>
        <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-sans text-sm text-slate-800">{texte}</pre>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(texte);
              setCopie(true);
              setTimeout(() => setCopie(false), 2000);
            } catch {
              /* presse-papiers indisponible : le texte reste sélectionnable */
            }
          }}
          className="press mt-3 w-full rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2.5 text-sm font-bold text-indigo-800"
        >
          {copie ? "Copié" : "Copier le résumé"}
        </button>
      </section>
    </div>
  );
}

function dateCourte(j: string): string {
  const [, m, d] = j.split("-");
  return `${d}/${m}`;
}
