"use client";

/**
 * Carte « Bac blanc du jour » en haut de l'Accueil : chapitre choisi, niveau,
 * jours d'affilée et état de la séance du jour. Au premier passage, l'élève
 * choisit son chapitre ; il peut en changer à tout moment, la progression de
 * chaque chapitre est gardée.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { chapitreConseille, etatInitial, jourDe, serieDeJours, type Niveau } from "@/lib/bac-blanc";
import type { ChapitreResume } from "@/lib/bac-blanc-acces";
import { chargerChapitre, chargerEtats, sauverChapitre, type Etats } from "@/lib/bac-blanc-stockage";

export function BacBlancCarte({
  userId,
  chapitres,
  filiere,
}: {
  userId: number;
  chapitres: ChapitreResume[];
  filiere: string | null;
}) {
  const [etats, setEtats] = useState<Etats | null>(null);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [changer, setChanger] = useState(false);
  const jour = useMemo(() => jourDe(new Date()), []);

  useEffect(() => {
    setEtats(chargerEtats(userId));
    setChoisi(chargerChapitre(userId));
  }, [userId]);

  if (chapitres.length === 0) return null;
  const conseille = chapitreConseille(chapitres);
  const ch = chapitres.find((c) => c.id === choisi);
  const bac = filiere === "C" || filiere === "D" ? `bac ${filiere}` : "bac";
  const choisir = (id: string) => {
    sauverChapitre(userId, id);
    setChoisi(id);
    setChanger(false);
  };

  return (
    <section className="surface mb-6 p-4 sm:p-5" aria-label="Bac blanc du jour">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-lg font-extrabold text-ink">Bac blanc du jour</h2>
        <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand">
          Nouveau · {chapitres.length} chapitre{chapitres.length > 1 ? "s" : ""} pour l&apos;instant
        </span>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">Gratuit</span>
      </div>
      <p className="mt-1 text-sm text-muted">10 minutes par jour, du cours jusqu&apos;aux vraies questions du {bac}.</p>

      {etats === null ? null : !ch || changer ? (
        <div className="mt-3">
          <p className="text-sm font-semibold text-ink">
            {ch ? "Passe à un autre chapitre (ta progression est gardée) :" : "Choisis ton chapitre pour commencer :"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {chapitres.map((c) => {
              const e = etats[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => choisir(c.id)}
                  className={`press rounded-xl border px-3 py-2 text-left text-sm font-bold ${
                    c.id === choisi ? "border-brand bg-brand/10 text-brand" : "border-[var(--line)] bg-white text-ink"
                  }`}
                >
                  {c.nom}
                  <span className="block text-[11px] font-semibold text-muted">
                    {e ? `Niveau ${e.niveau} sur 5` : c.id === conseille?.id ? "Conseillé en ce moment" : "Pas encore commencé"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <Etat ch={ch} etats={etats} jour={jour} plusieurs={chapitres.length > 1} changer={() => setChanger(true)} />
      )}
    </section>
  );
}

function Etat({
  ch,
  etats,
  jour,
  plusieurs,
  changer,
}: {
  ch: ChapitreResume;
  etats: Etats;
  jour: string;
  plusieurs: boolean;
  changer: () => void;
}) {
  const e = etats[ch.id] ?? etatInitial(ch.id);
  const seance = e.seances.find((s) => s.jour === jour);
  const fait = !!seance?.terminee;
  const serie = serieDeJours(etats, jour);
  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-base font-bold text-ink">{ch.nom}</p>
        {plusieurs && (
          <button type="button" onClick={changer} className="text-xs font-semibold text-brand hover:underline">
            Changer de chapitre
          </button>
        )}
      </div>
      <p className="text-sm text-muted">
        {e.niveau5Valide ? "Niveau 5 validé, on entretient." : `Niveau ${e.niveau} sur 5 : ${ch.niveaux[e.niveau as Niveau]}`}
        {serie > 0 && ` · ${serie} jour${serie > 1 ? "s" : ""} d'affilée`}
      </p>
      <div className="mt-2 flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-2 flex-1 rounded-full ${
              e.niveau5Valide || n < e.niveau ? "bg-emerald-500" : n === e.niveau ? "bg-brand" : "bg-ink/10"
            }`}
          />
        ))}
      </div>
      <Link
        href="/entrainement"
        className={`press mt-3 flex w-full items-center justify-center rounded-[1.2rem] px-3 py-2.5 text-sm font-bold ${
          fait ? "border border-emerald-300 bg-emerald-50 text-emerald-800" : "bg-brand-grad text-white"
        }`}
      >
        {fait ? "Fait aujourd'hui · revoir mes réponses" : seance ? "Reprendre mes 3 questions" : "Mes 3 questions du jour"}
      </Link>
    </div>
  );
}
