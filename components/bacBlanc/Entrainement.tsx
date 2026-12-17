/**
 * Onglet Entraînement : le même bac blanc que la page /entrainement du site
 * (src/app/entrainement/EntrainementClient.tsx), avec la même logique
 * (lib/bacBlanc.ts) et la même progression, gardée sur le compte.
 *
 * - Premier passage : choix du chapitre (conseillé : nombres complexes).
 * - Chaque jour : 3 QCM du niveau en cours + les questions ratées à J+2 / J+7.
 * - Tous les 2 jours : 3 exercices sur papier, corrigé et barème pour se noter.
 * - Une question d'un autre chapitre déjà travaillé, pour ne pas oublier.
 * - Progression : score de maîtrise, erreurs qui reviennent, résumé parent.
 */
import * as Clipboard from "expo-clipboard";
import { ArrowLeft } from "phosphor-react-native";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Pressable, Share, View } from "react-native";

import { Barre, Maths } from "@/components/bacBlanc/Barre";
import { BrandButton, SoftButton, Surface, Text, TextInput } from "@/components/ui";
import {
  ajouterJours,
  chapitreConseille,
  parMatiere,
  ecritsDus,
  enregistrerAutocorrection,
  erreursQuiReviennent,
  etatInitial,
  melanger,
  questionEntretien,
  repondre,
  repondreEntretien,
  resumeSemaine,
  rngDepuis,
  scoreMaitrise,
  seanceDuJour,
  serieDeJours,
  serieEcriteDuJour,
  texteResumeParent,
  totalBareme,
  type ChapitreBanque,
  type EtatChapitre,
  type Niveau,
  type Qcm,
  type ReponseQcm,
} from "@/lib/bacBlanc";
import type { Etats } from "@/lib/bacBlancStore";
import { colors } from "@/lib/theme";

export type Vue = "accueil" | "seance" | "ecrits" | "progres" | "entretien";

export function Entrainement({
  chapitres,
  apercu,
  etats,
  chapitreId,
  jour,
  vue,
  setVue,
  majChapitre,
  choisirChapitre,
}: {
  chapitres: ChapitreBanque[];
  apercu: boolean;
  etats: Etats;
  chapitreId: string | null;
  jour: string;
  vue: Vue;
  setVue: (v: Vue) => void;
  majChapitre: (id: string, e: EtatChapitre) => void;
  choisirChapitre: (id: string) => void;
}) {
  const ch = chapitres.find((c) => c.id === chapitreId);
  const choisir = (id: string) => {
    choisirChapitre(id);
    setVue("accueil");
  };
  const entretien = ch ? questionEntretien(etats, chapitres, ch.id, jour) : null;
  const retour = () => setVue("accueil");

  return (
    <View>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-[28px] font-extrabold leading-[32px] text-ink">Bac blanc du jour</Text>
        <View className="rounded-full bg-orange-100 px-3 py-1">
          <Text className="text-[12px] font-bold text-brand">Bêta</Text>
        </View>
      </View>
      {apercu ? (
        <View className="mt-2 rounded-xl bg-amber-50 px-3 py-2">
          <Text className="text-[12px] text-amber-800">
            Aperçu admin : toutes les questions sont tirées, y compris celles qui ne sont pas encore relues.
          </Text>
        </View>
      ) : null}

      {!ch ? (
        <ChoixChapitre chapitres={chapitres} etats={etats} choisir={choisir} />
      ) : vue === "seance" ? (
        <SeanceVue ch={ch} etat={etats[ch.id] ?? etatInitial(ch.id)} jour={jour} maj={(e) => majChapitre(ch.id, e)} retour={retour} />
      ) : vue === "ecrits" ? (
        <EcritsVue ch={ch} etat={etats[ch.id] ?? etatInitial(ch.id)} jour={jour} maj={(e) => majChapitre(ch.id, e)} retour={retour} />
      ) : vue === "progres" ? (
        <ProgresVue ch={ch} etat={etats[ch.id] ?? etatInitial(ch.id)} jour={jour} retour={retour} />
      ) : vue === "entretien" && entretien ? (
        <EntretienVue
          entretien={entretien}
          chapitres={chapitres}
          etats={etats}
          jour={jour}
          majChapitre={majChapitre}
          retour={retour}
        />
      ) : (
        <Accueil ch={ch} chapitres={chapitres} etats={etats} jour={jour} entretien={entretien} ouvrir={setVue} choisir={choisir} />
      )}
    </View>
  );
}

// ─── Petits éléments ────────────────────────────────────────────────────

function Retour({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} className="mt-4 flex-row items-center gap-1.5 self-start active:opacity-70">
      <ArrowLeft size={16} weight="bold" color={colors.brand} />
      <Text className="text-[14px] font-semibold text-brand">{label}</Text>
    </Pressable>
  );
}

function Carte({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <Surface className={`p-4 ${className}`}>{children}</Surface>;
}

function Bouton({
  label,
  onPress,
  ton = "neutre",
}: {
  label: string;
  onPress: () => void;
  ton?: "neutre" | "papier" | "entretien" | "vert";
}) {
  const styles = {
    neutre: "border-line bg-white",
    papier: "border-amber-300 bg-amber-50",
    entretien: "border-violet-300 bg-white",
    vert: "border-emerald-300 bg-emerald-50",
  }[ton];
  const texte = { neutre: "text-ink", papier: "text-amber-900", entretien: "text-violet-900", vert: "text-emerald-800" }[ton];
  return (
    <Pressable onPress={onPress} className={`items-center rounded-[18px] border px-3 py-3 active:scale-[0.97] ${styles}`}>
      <Text className={`text-center text-[14px] font-bold ${texte}`}>{label}</Text>
    </Pressable>
  );
}

function dateCourte(j: string): string {
  const [, m, d] = j.split("-");
  return `${d}/${m}`;
}

// ─── Choix du chapitre (premier passage) ────────────────────────────────

function ChoixChapitre({
  chapitres,
  etats,
  choisir,
}: {
  chapitres: ChapitreBanque[];
  etats: Etats;
  choisir: (id: string) => void;
}) {
  const conseille = chapitreConseille(chapitres);
  return (
    <View className="mt-4">
      <Text className="text-[14px] leading-5 text-muted">
        Chaque jour : 3 questions sur ton chapitre, du cours jusqu'aux vraies questions du bac. Tous les 2 jours : 3
        exercices à faire sur papier, que tu corriges toi-même avec le barème.
      </Text>
      <Text className="mt-4 text-[15px] font-bold text-ink">Sur quel chapitre veux-tu t'entraîner ?</Text>
      <Text className="text-[12px] text-muted">Tu pourras changer à tout moment, ta progression est gardée.</Text>
      {parMatiere(chapitres).map((g) => (
        <View key={g.matiere} className="mt-3">
          {parMatiere(chapitres).length > 1 ? (
            <Text className="text-[12px] font-bold uppercase tracking-wide text-muted">{g.nom}</Text>
          ) : null}
          <View className="mt-2 gap-2">
            {g.chapitres.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => choisir(c.id)}
                className="rounded-[20px] border border-line bg-white px-4 py-3 active:scale-[0.98]"
              >
                <Text className="text-[16px] font-bold text-ink">{c.nom}</Text>
                <Text className="text-[12px] font-semibold text-muted">
                  {etats[c.id]
                    ? `Niveau ${etats[c.id].niveau} sur 5`
                    : c.id === conseille?.id
                      ? `Conseillé en ce moment · bac ${c.series}`
                      : `Bac ${c.series}`}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Accueil du chapitre choisi ─────────────────────────────────────────

function Accueil({
  ch,
  chapitres,
  etats,
  jour,
  entretien,
  ouvrir,
  choisir,
}: {
  ch: ChapitreBanque;
  chapitres: ChapitreBanque[];
  etats: Etats;
  jour: string;
  entretien: ReturnType<typeof questionEntretien>;
  ouvrir: (v: Vue) => void;
  choisir: (id: string) => void;
}) {
  const e = etats[ch.id] ?? etatInitial(ch.id);
  const seance = e.seances.find((s) => s.jour === jour);
  const faite = !!seance?.terminee && seance.reponses.length >= seance.qcmIds.length + seance.rappelIds.length;
  const serie = e.ecrits.find((s) => s.jour === jour);
  const papierDu = ecritsDus(e, jour) || (!!serie && serie.note === undefined);
  const jours = serieDeJours(etats, jour);
  const autres = chapitres.filter((c) => c.id !== ch.id);
  const chEntretien = entretien ? chapitres.find((c) => c.id === entretien.chapitre) : undefined;

  return (
    <View className="mt-4 gap-4">
      <Carte>
        <View className="flex-row items-baseline justify-between gap-2">
          <Text className="flex-1 text-[18px] font-bold text-ink">{ch.nom}</Text>
          <Text className="text-[12px] font-semibold text-muted">Maîtrise {scoreMaitrise(e)}/100</Text>
        </View>
        <Text className="text-[14px] text-muted">
          {e.niveau5Valide
            ? "Chapitre validé jusqu'au niveau 5. On continue pour l'entretenir."
            : `Niveau ${e.niveau} sur 5 : ${ch.niveaux[e.niveau].titre}`}
          {jours > 0 ? ` · ${jours} jour${jours > 1 ? "s" : ""} d'affilée` : ""}
        </Text>
        <Barre niveau={e.niveau} valide={e.niveau5Valide} />
        <View className="mt-3 gap-2">
          {faite ? (
            <Bouton ton="vert" label="Revoir la séance du jour ✓" onPress={() => ouvrir("seance")} />
          ) : (
            <BrandButton
              label={seance ? "Reprendre la séance du jour" : "Commencer les 3 questions du jour"}
              onPress={() => ouvrir("seance")}
            />
          )}
          {ch.exercices.length > 0 ? (
            <Bouton
              ton={papierDu ? "papier" : "neutre"}
              label={papierDu ? "3 exercices sur papier à faire" : "Exercices sur papier (prochains dans 2 jours)"}
              onPress={() => ouvrir("ecrits")}
            />
          ) : null}
          <Bouton label="Ma progression et le résumé pour les parents" onPress={() => ouvrir("progres")} />
        </View>
      </Carte>

      {entretien && chEntretien ? (
        <View className="rounded-[24px] border border-violet-200 bg-violet-50 p-4">
          <Text className="text-[14px] font-bold text-violet-900">Pour ne pas oublier : {chEntretien.nom}</Text>
          <Text className="text-[12px] text-violet-800">
            {entretien.reponse
              ? entretien.reponse.juste
                ? "Question du jour faite, bonne réponse."
                : "Question du jour faite."
              : "Une question d'un chapitre déjà travaillé, pour garder la main."}
          </Text>
          <View className="mt-2">
            <Bouton
              ton="entretien"
              label={entretien.reponse ? "Revoir la question" : "Répondre à 1 question"}
              onPress={() => ouvrir("entretien")}
            />
          </View>
        </View>
      ) : null}

      {autres.length > 0 ? (
        <View>
          <Text className="text-[12px] font-bold uppercase tracking-wide text-muted">Changer de chapitre</Text>
          {parMatiere(autres).map((g) => (
            <View key={g.matiere} className="mt-2">
              {parMatiere(chapitres).length > 1 ? (
                <Text className="text-[12px] font-semibold text-muted">{g.nom}</Text>
              ) : null}
              <View className="mt-1 flex-row flex-wrap gap-2">
                {g.chapitres.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => choisir(c.id)}
                    className="rounded-2xl border border-line bg-white px-3 py-2 active:scale-[0.97]"
                  >
                    <Text className="text-[14px] font-bold text-ink">{c.nom}</Text>
                    <Text className="text-[11px] font-semibold text-muted">
                      {etats[c.id] ? `Niveau ${etats[c.id].niveau} sur 5, progression gardée` : "Pas encore commencé"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : null}
      <Text className="text-[12px] text-muted">Ta progression est gardée sur ton compte, dans l'appli comme sur le site.</Text>
    </View>
  );
}

// ─── Question d'entretien (autre chapitre) ──────────────────────────────

function EntretienVue({
  entretien,
  chapitres,
  etats,
  jour,
  majChapitre,
  retour,
}: {
  entretien: NonNullable<ReturnType<typeof questionEntretien>>;
  chapitres: ChapitreBanque[];
  etats: Etats;
  jour: string;
  majChapitre: (id: string, e: EtatChapitre) => void;
  retour: () => void;
}) {
  const ch = chapitres.find((c) => c.id === entretien.chapitre);
  const q = ch?.qcm.find((x) => x.id === entretien.qcmId);
  if (!ch || !q) return null;
  const etat = etats[ch.id] ?? etatInitial(ch.id);
  return (
    <View>
      <Retour label="Retour" onPress={retour} />
      <Text className="mt-1 text-[12px] font-semibold uppercase tracking-wide text-muted">Pour ne pas oublier : {ch.nom}</Text>
      <Question
        q={q}
        ch={ch}
        jour={jour}
        numero={1}
        total={1}
        rappel
        reponse={entretien.reponse}
        repondre={(texte) => majChapitre(ch.id, repondreEntretien(etat, ch, jour, q.id, texte).etat)}
        suivant={retour}
      />
    </View>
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
  if (!seance) return <Text className="mt-6 text-[14px] text-muted">Préparation des questions…</Text>;

  const ordre = [...seance.qcmIds, ...seance.rappelIds];
  const reponses = new Map(seance.reponses.map((r) => [r.qcmId, r]));
  const enCours = vue ?? ordre.find((id) => !reponses.has(id)) ?? null;
  const index = enCours ? ordre.indexOf(enCours) : ordre.length;
  const q = enCours ? ch.qcm.find((x) => x.id === enCours) : undefined;
  const bonnes = seance.reponses.filter((r) => !r.rappel && r.juste).length;

  return (
    <View>
      <Retour label={ch.nom} onPress={retour} />
      <Text className="mt-1 text-[12px] font-semibold uppercase tracking-wide text-muted">
        Niveau {seance.niveau} : {ch.niveaux[seance.niveau].titre}
      </Text>
      <View className="mt-2 flex-row gap-1">
        {ordre.map((id) => {
          const r = reponses.get(id);
          return (
            <View
              key={id}
              className="h-1.5 flex-1 rounded-full"
              style={{
                backgroundColor: r ? (r.juste ? "#10b981" : "#fb7185") : id === enCours ? colors.brand : "rgba(27,27,31,0.1)",
              }}
            />
          );
        })}
      </View>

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
        <Bilan ch={ch} etat={etat} bonnes={bonnes} sur={seance.qcmIds.length} passage={dernierPassage} retour={retour} />
      )}
    </View>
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
  // Ordre des choix mélangé, mais stable pour une question et un jour donnés (le même que sur le site).
  const choix = useMemo(() => melanger(q.choix, rngDepuis(`${q.id}|${jour}`)), [q, jour]);
  const erreur = reponse?.erreur ? ch.erreurs.find((e) => e.id === reponse.erreur) : undefined;

  return (
    <Carte className="mt-4">
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="text-[12px] font-semibold text-muted">
          Question {numero} sur {total}
        </Text>
        {rappel ? (
          <View className="rounded-full bg-violet-100 px-2 py-0.5">
            <Text className="text-[11px] font-semibold text-violet-800">Rappel d'une erreur</Text>
          </View>
        ) : null}
      </View>
      <View className="mt-2">
        <Maths texte={q.enonce} />
      </View>
      <View className="mt-3 gap-2">
        {choix.map((c, i) => {
          const choisi = reponse?.choix === c.texte;
          const style = !reponse
            ? "border-line bg-white"
            : c.juste
              ? "border-emerald-400 bg-emerald-50"
              : choisi
                ? "border-rose-400 bg-rose-50"
                : "border-line bg-white opacity-60";
          return (
            <Pressable
              key={i}
              disabled={!!reponse}
              onPress={() => choisir(c.texte)}
              accessibilityRole="button"
              accessibilityLabel={`Réponse ${String.fromCharCode(65 + i)}`}
              className={`flex-row gap-2 rounded-2xl border px-3 py-2 active:scale-[0.98] ${style}`}
            >
              <Text className="pt-1 text-[14px] font-bold text-muted">{String.fromCharCode(65 + i)}.</Text>
              <View className="min-w-0 flex-1">
                <Maths texte={c.texte} />
              </View>
            </Pressable>
          );
        })}
      </View>

      {reponse ? (
        <View className="mt-4 gap-3">
          {reponse.juste ? (
            <Text className="text-[14px] font-bold text-emerald-700">Bonne réponse.</Text>
          ) : (
            <View className="rounded-2xl bg-rose-50 px-3 py-2">
              <Text className="text-[14px] font-bold text-rose-800">Erreur fréquente : {erreur?.nom ?? "réponse fausse"}</Text>
              {erreur?.conseil ? <Maths texte={erreur.conseil} /> : null}
            </View>
          )}
          <View className="rounded-2xl bg-stone-50 px-3 py-2">
            <Maths texte={q.explication} />
          </View>
          <BrandButton label="Continuer" onPress={suivant} />
        </View>
      ) : null}
    </Carte>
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
    <Carte className="mt-4 items-center">
      <Text className="text-[32px] font-extrabold text-ink">
        {bonnes}/{sur}
      </Text>
      <Text className="mt-2 text-center text-[14px] text-ink">{message}</Text>
      <Text className="mt-1 text-[12px] text-muted">Maîtrise du chapitre : {scoreMaitrise(etat)}/100</Text>
      <View className="mt-4 w-full">
        <BrandButton label="Retour" onPress={retour} />
      </View>
    </Carte>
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
      <View>
        <Retour label={ch.nom} onPress={retour} />
        <Carte className="mt-4">
          {dus ? (
            <>
              <Text className="text-[14px] leading-5 text-ink">
                3 exercices à faire sur une feuille, comme au bac. Prends ton temps, puis reviens ici pour te corriger avec le
                barème.
              </Text>
              <BrandButton className="mt-3" label="Voir les 3 exercices" onPress={() => maj(serieEcriteDuJour(etat, ch, jour).etat)} />
            </>
          ) : (
            <Text className="text-[14px] text-ink">
              Prochains exercices sur papier le {dateCourte(ajouterJours(derniere?.jour ?? jour, 2))}.
              {derniere?.note !== undefined ? ` Dernière note : ${derniere.note}/20.` : ""}
            </Text>
          )}
        </Carte>
      </View>
    );
  }

  const exercices = serie.exerciceIds
    .map((id) => ch.exercices.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => !!e);
  const note = serie.note;

  return (
    <View>
      <Retour label={ch.nom} onPress={retour} />
      <Text className="mt-1 text-[12px] text-muted">Série du {dateCourte(serie.jour)}</Text>
      {note !== undefined ? (
        <View className="mt-2 rounded-2xl bg-emerald-50 px-3 py-2">
          <Text className="text-[14px] font-bold text-emerald-800">
            Ta note : {note}/20. Prochaine série le {dateCourte(ajouterJours(serie.jour, 2))}.
          </Text>
        </View>
      ) : null}
      <View className="mt-3 gap-4">
        {exercices.map((e, n) => (
          <Carte key={e.id}>
            <Text className="text-[15px] font-bold text-ink">
              Exercice {n + 1} : {e.titre} <Text className="text-[12px] font-semibold text-muted">({totalBareme(e)} points)</Text>
            </Text>
            <View className="mt-2">
              <Maths texte={e.enonce} />
            </View>
            {corrige || note !== undefined ? (
              <View className="mt-3 rounded-2xl bg-stone-50 p-3">
                <Text className="text-[12px] font-bold uppercase tracking-wide text-muted">Corrigé</Text>
                <Maths texte={e.corrige} />
                <Text className="mt-3 text-[12px] font-bold uppercase tracking-wide text-muted">Ta note, critère par critère</Text>
                <View className="mt-1 gap-2">
                  {e.bareme.map((c, i) => {
                    const valeur = (serie.points ?? points)[e.id]?.[i] ?? 0;
                    const options = [0, c.points / 2, c.points];
                    return (
                      <View key={i}>
                        <Text className="text-[14px] text-ink">
                          <Text className="font-semibold">{c.question}</Text> · {c.critere}
                        </Text>
                        <View className="mt-1 flex-row flex-wrap gap-1">
                          {options.map((v) => {
                            const actif = valeur === v;
                            return (
                              <Pressable
                                key={v}
                                disabled={note !== undefined}
                                onPress={() =>
                                  setPoints((p) => {
                                    const ligne = [...(p[e.id] ?? e.bareme.map(() => 0))];
                                    ligne[i] = v;
                                    return { ...p, [e.id]: ligne };
                                  })
                                }
                                className={`rounded-lg border px-2.5 py-1.5 ${actif ? "border-brand bg-brand" : "border-line bg-white"}`}
                              >
                                <Text className={`text-[12px] font-bold ${actif ? "text-white" : "text-ink"}`}>
                                  {v === 0 ? "0" : v === c.points ? `${v} (tout)` : `${v} (moitié)`}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </Carte>
        ))}
      </View>
      {note === undefined ? (
        corrige ? (
          <BrandButton
            className="mt-4"
            label="Enregistrer ma note"
            onPress={() => maj(enregistrerAutocorrection(etat, ch, serie.jour, points))}
          />
        ) : (
          <BrandButton className="mt-4" label="J'ai fini sur papier : voir le corrigé et me noter" onPress={() => setCorrige(true)} />
        )
      ) : null}
    </View>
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
    <View className="gap-4">
      <Retour label={ch.nom} onPress={retour} />
      <Carte>
        <Text className="text-[36px] font-extrabold text-ink">
          {scoreMaitrise(etat)}
          <Text className="text-[18px] text-muted">/100</Text>
        </Text>
        <Text className="text-[14px] text-muted">
          Maîtrise du chapitre : 70 % pour les QCM (niveaux validés et réussite récente), 30 % pour les exercices sur papier.
        </Text>
        <Barre niveau={etat.niveau} valide={etat.niveau5Valide} />
        <View className="mt-3 gap-1">
          {etat.passages.map((p, i) => (
            <Text key={i} className="text-[14px] text-ink">
              Niveau {p.niveau} {p.niveau === 5 && etat.niveau5Valide && i === etat.passages.length - 1 ? "validé" : "atteint"} le{" "}
              {dateCourte(p.jour)}
            </Text>
          ))}
          {notes.length > 0 ? (
            <Text className="text-[14px] text-ink">
              Notes sur papier : {notes.map((n) => `${n.note}/20 (${dateCourte(n.jour)})`).join(", ")}
            </Text>
          ) : null}
        </View>
      </Carte>

      <Carte>
        <Text className="text-[15px] font-bold text-ink">Erreurs qui reviennent (4 dernières semaines)</Text>
        {erreurs.length === 0 ? (
          <Text className="mt-1 text-[14px] text-muted">Aucune erreur faite deux fois pour l'instant.</Text>
        ) : (
          <View className="mt-2 gap-2">
            {erreurs.map((e) => (
              <View key={e.erreur.id} className="rounded-2xl bg-rose-50 px-3 py-2">
                <Text className="text-[14px] font-bold text-rose-800">
                  {e.erreur.nom} · {e.fois} fois
                </Text>
                <Maths texte={e.erreur.conseil} />
              </View>
            ))}
          </View>
        )}
      </Carte>

      <Carte>
        <Text className="text-[15px] font-bold text-ink">Résumé de la semaine pour les parents</Text>
        <Text className="mt-2 text-[12px] font-semibold text-muted">Ton prénom (facultatif)</Text>
        <TextInput
          value={prenom}
          onChangeText={setPrenom}
          className="mt-1 rounded-xl border border-line bg-white px-3 py-2 text-[14px] text-ink"
        />
        <View className="mt-3 rounded-2xl bg-stone-50 p-3">
          <Text selectable className="text-[14px] leading-5 text-ink">
            {texte}
          </Text>
        </View>
        <View className="mt-3 gap-2">
          <BrandButton label="Envoyer le résumé" onPress={() => void Share.share({ message: texte }).catch(() => undefined)} />
          <SoftButton
            label={copie ? "Copié" : "Copier le résumé"}
            onPress={async () => {
              try {
                await Clipboard.setStringAsync(texte);
                setCopie(true);
                setTimeout(() => setCopie(false), 2000);
              } catch {
                /* presse-papiers indisponible : le texte reste sélectionnable */
              }
            }}
          />
        </View>
      </Carte>
    </View>
  );
}
