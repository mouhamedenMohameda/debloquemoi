/**
 * Carte « Bac blanc du jour » en haut de l'Accueil (comme sur le site) :
 * chapitre choisi, niveau, jours d'affilée et état de la séance du jour.
 * Au premier passage l'élève choisit son chapitre ; il peut en changer à tout
 * moment, la progression de chaque chapitre est gardée sur son compte.
 * Cachée tant que la bêta n'est pas ouverte à ce compte.
 */
import { useRouter } from "expo-router";
import { ArrowRight } from "phosphor-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { Barre } from "@/components/bacBlanc/Barre";
import { BrandButton, SoftButton, Surface, Text } from "@/components/ui";
import { chapitreConseille, etatInitial, jourDe, serieDeJours } from "@/lib/bacBlanc";
import { useBacBlanc } from "@/lib/bacBlancStore";

export function BacBlancCarte() {
  const router = useRouter();
  const { banque, etats, chapitre: choisi, choisirChapitre } = useBacBlanc();
  const [changer, setChanger] = useState(false);
  const jour = useMemo(() => jourDe(new Date()), []);

  if (!banque?.acces || banque.chapitres.length === 0 || !etats) return null;
  const chapitres = banque.chapitres;
  const conseille = chapitreConseille(chapitres);
  const ch = chapitres.find((c) => c.id === choisi);
  const bac = banque.filiere ? `bac ${banque.filiere}` : "bac";
  const choisir = (id: string) => {
    choisirChapitre(id);
    setChanger(false);
  };

  let bas;
  if (!ch || changer) {
    bas = (
      <View className="mt-3">
        <Text className="text-[14px] font-semibold text-ink">
          {ch ? "Passe à un autre chapitre (ta progression est gardée) :" : "Choisis ton chapitre pour commencer :"}
        </Text>
        <View className="mt-2 flex-row flex-wrap gap-2">
          {chapitres.map((c) => {
            const e = etats[c.id];
            const actif = c.id === choisi;
            return (
              <Pressable
                key={c.id}
                onPress={() => choisir(c.id)}
                className={`rounded-2xl border px-3 py-2 active:scale-[0.97] ${actif ? "border-brand bg-orange-50" : "border-line bg-white"}`}
              >
                <Text className={`text-[14px] font-bold ${actif ? "text-brand" : "text-ink"}`}>{c.nom}</Text>
                <Text className="text-[11px] font-semibold text-muted">
                  {e ? `Niveau ${e.niveau} sur 5` : c.id === conseille?.id ? "Conseillé en ce moment" : "Pas encore commencé"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  } else {
    const e = etats[ch.id] ?? etatInitial(ch.id);
    const seance = e.seances.find((s) => s.jour === jour);
    const fait = !!seance?.terminee;
    const serie = serieDeJours(etats, jour);
    const ouvrir = () => router.navigate("/(tabs)/entrainement");
    bas = (
      <View className="mt-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text className="flex-1 text-[16px] font-bold text-ink">{ch.nom}</Text>
          {chapitres.length > 1 ? (
            <Pressable onPress={() => setChanger(true)} hitSlop={8}>
              <Text className="text-[12px] font-semibold text-brand">Changer de chapitre</Text>
            </Pressable>
          ) : null}
        </View>
        <Text className="text-[14px] text-muted">
          {e.niveau5Valide ? "Niveau 5 validé, on entretient." : `Niveau ${e.niveau} sur 5 : ${ch.niveaux[e.niveau].titre}`}
          {serie > 0 ? ` · ${serie} jour${serie > 1 ? "s" : ""} d'affilée` : ""}
        </Text>
        <Barre niveau={e.niveau} valide={e.niveau5Valide} />
        {fait ? (
          <SoftButton className="mt-3" label="Fait aujourd'hui · revoir mes réponses" onPress={ouvrir} />
        ) : (
          <BrandButton
            className="mt-3"
            label={seance ? "Reprendre mes 3 questions" : "Mes 3 questions du jour"}
            iconRight={<ArrowRight size={18} weight="bold" color="#fff" />}
            onPress={ouvrir}
          />
        )}
      </View>
    );
  }

  return (
    <Surface className="mb-6 p-4">
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="text-[18px] font-extrabold text-ink">Bac blanc du jour</Text>
        <View className="rounded-full bg-orange-100 px-2.5 py-0.5">
          <Text className="text-[11px] font-bold text-brand">
            Nouveau · {chapitres.length} chapitre{chapitres.length > 1 ? "s" : ""} pour l'instant
          </Text>
        </View>
        <View className="rounded-full bg-emerald-100 px-2.5 py-0.5">
          <Text className="text-[11px] font-bold text-emerald-800">Gratuit</Text>
        </View>
      </View>
      <Text className="mt-1 text-[14px] text-muted">10 minutes par jour, du cours {"jusqu'aux vraies questions du " + bac + "."}</Text>
      {bas}
    </Surface>
  );
}
