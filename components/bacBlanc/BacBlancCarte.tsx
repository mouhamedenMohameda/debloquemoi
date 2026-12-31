/**
 * Carte « Bac blanc du jour » en haut de l'Accueil.
 *
 * Une carte orange montre le chapitre du jour (choisi, ou conseillé au
 * premier passage) avec son anneau de niveau et le bouton de la séance.
 * En dessous, les autres chapitres défilent sur le côté en petites cartes,
 * rangés par matière ; en toucher une en fait le chapitre du jour (la
 * progression de chaque chapitre reste gardée sur le compte).
 * Cachée tant que la bêta n'est pas ouverte à ce compte.
 */
import { useRouter } from "expo-router";
import { ArrowRight } from "phosphor-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Anneau, useMoinsDAnimations } from "@/components/bacBlanc/Anneau";
import { BrandGradient, Text } from "@/components/ui";
import {
  chapitreConseille,
  etatInitial,
  jourDe,
  matiereDe,
  parMatiere,
  serieDeJours,
  type ChapitreBanque,
  type EtatChapitre,
  type Matiere,
} from "@/lib/bacBlanc";
import { useBacBlanc } from "@/lib/bacBlancStore";
import { colors, shadowBrand, shadowSoft } from "@/lib/theme";

const VERT = "#10b981";

function Flamme() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill={colors.sun} />
    </Svg>
  );
}

/** Part de l'anneau et texte au centre pour un chapitre (rien = pas commencé). */
function niveauDe(e: EtatChapitre | undefined) {
  if (!e) return { part: 0, court: "Nouveau" };
  if (e.niveau5Valide) return { part: 1, court: "5/5" };
  return { part: e.niveau / 5, court: `${e.niveau}/5` };
}

function PetiteCarte({
  ch,
  e,
  conseille,
  onPress,
}: {
  ch: ChapitreBanque;
  e: EtatChapitre | undefined;
  conseille: boolean;
  onPress: () => void;
}) {
  const n = niveauDe(e);
  const etat = e ? (e.niveau5Valide ? "Niveau 5 validé" : `Niveau ${e.niveau} sur 5`) : conseille ? "Conseillé" : "À découvrir";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${ch.nom}, ${etat}. Choisir ce chapitre`}
      className="mr-2.5 rounded-[18px] border border-line bg-white p-3 active:scale-[0.97]"
      style={[shadowSoft, { width: 132, minHeight: 118 }]}
    >
      <Anneau
        taille={38}
        epaisseur={4}
        part={n.part}
        couleur={e && (e.niveau >= 3 || e.niveau5Valide) ? VERT : colors.brand}
        fond="rgba(27,27,31,0.08)"
        texte={e ? (e.niveau5Valide ? "5" : String(e.niveau)) : "·"}
        texteCouleur={colors.ink}
        texteTaille={11}
      />
      <Text className="mt-1.5 text-[14px] font-extrabold leading-[17px] text-ink" numberOfLines={2}>
        {ch.nom}
      </Text>
      <Text className={`mt-1 text-[12px] font-semibold ${e ? "text-emerald-700" : "text-muted"}`}>{etat}</Text>
    </Pressable>
  );
}

export function BacBlancCarte() {
  const router = useRouter();
  const { banque, etats, chapitre: choisi, choisirChapitre } = useBacBlanc();
  const jour = useMemo(() => jourDe(new Date()), []);
  const moins = useMoinsDAnimations();
  const [onglet, setOnglet] = useState<Matiere | null>(null);
  const chapitres = banque?.chapitres ?? [];
  const conseille = chapitreConseille(chapitres);
  const ch = chapitres.find((c) => c.id === choisi);
  const hero = ch ?? conseille;

  // Entrée de la carte du jour, rejouée quand le chapitre change.
  const entree = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (moins) {
      entree.setValue(1);
      return;
    }
    entree.setValue(0);
    const a = Animated.timing(entree, { toValue: 1, duration: 350, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [hero?.id, moins, entree]);

  if (!banque?.acces || chapitres.length === 0 || !etats || !hero) return null;

  const e = etats[hero.id];
  const commence = !!ch && !!e;
  const etatHero = e ?? etatInitial(hero.id);
  const seance = commence ? etatHero.seances.find((s) => s.jour === jour) : undefined;
  const fait = !!seance?.terminee;
  const serie = serieDeJours(etats, jour);
  const n = niveauDe(commence ? e : undefined);

  const sous = !commence
    ? !ch
      ? "Conseillé pour commencer"
      : "Pas encore commencé, on démarre au niveau 1"
    : etatHero.niveau5Valide
      ? "Niveau 5 validé, on entretient."
      : `Niveau ${etatHero.niveau} sur 5 : ${hero.niveaux[etatHero.niveau].titre}`;
  const bouton = !commence
    ? "Commencer ce chapitre"
    : fait
      ? "Fait aujourd'hui · revoir mes réponses"
      : seance
        ? "Reprendre mes 3 questions"
        : "Mes 3 questions du jour";

  const ouvrir = () => {
    if (!ch) choisirChapitre(hero.id);
    router.navigate("/(tabs)/entrainement");
  };

  const groupes = parMatiere(chapitres);
  const matiere = onglet && groupes.some((g) => g.matiere === onglet) ? onglet : matiereDe(hero);
  const groupe = groupes.find((g) => g.matiere === matiere) ?? groupes[0];
  const autres = groupe ? groupe.chapitres.filter((c) => c.id !== hero.id) : [];

  return (
    <View className="mb-6">
      <View style={[shadowBrand, { borderRadius: 24, shadowOpacity: 0.3 }]}>
        <BrandGradient style={{ borderRadius: 24, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14 }}>
          <View className="flex-row items-center gap-1.5">
            <Text className="text-[13px] font-extrabold text-white">Bac blanc du jour</Text>
            <View className="rounded-full bg-white/20 px-2 py-0.5">
              <Text className="text-[11px] font-bold text-white">Gratuit</Text>
            </View>
            <View className="flex-1" />
            {serie > 0 ? (
              <View className="flex-row items-center gap-1 rounded-full bg-black/20 px-2.5 py-1">
                <Flamme />
                <Text className="text-[13px] font-extrabold text-white">
                  {serie} jour{serie > 1 ? "s" : ""}
                </Text>
              </View>
            ) : null}
          </View>

          <Animated.View
            style={{
              marginTop: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              opacity: entree,
              transform: [{ translateX: entree.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
            }}
          >
            <Anneau
              taille={66}
              epaisseur={6}
              part={n.part}
              couleur={colors.sun}
              fond="rgba(255,255,255,0.25)"
              texte={n.court}
              texteCouleur="#fff"
              texteTaille={n.court.length > 3 ? 12 : 16}
            />
            <View className="flex-1">
              <Text className="text-[21px] font-extrabold leading-[25px] text-white">{hero.nom}</Text>
              <Text className="mt-0.5 text-[13px] leading-[17px] text-white/90">{sous}</Text>
            </View>
          </Animated.View>

          <Pressable
            onPress={ouvrir}
            accessibilityRole="button"
            className={`mt-3.5 h-[50px] flex-row items-center justify-center gap-2 rounded-[15px] px-3 active:scale-[0.97] ${fait ? "border border-white/60" : "bg-white"}`}
          >
            <Text className={`text-[16px] font-extrabold ${fait ? "text-white" : "text-brand"}`} numberOfLines={1}>
              {bouton}
            </Text>
            {fait ? null : <ArrowRight size={18} weight="bold" color={colors.brand} />}
          </Pressable>
          <Text className="mt-2 text-center text-[12px] text-white/85">3 questions · environ 10 minutes</Text>
        </BrandGradient>
      </View>

      {autres.length > 0 || groupes.length > 1 ? (
        <>
          <View className="mt-4 flex-row items-center gap-1.5">
            <Text className="flex-1 text-[16px] font-extrabold text-ink">Autres chapitres</Text>
            {groupes.length > 1
              ? groupes.map((g) => {
                  const actif = g.matiere === matiere;
                  return (
                    <Pressable
                      key={g.matiere}
                      onPress={() => setOnglet(g.matiere)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: actif }}
                      className={`h-8 justify-center rounded-full px-3 ${actif ? "bg-ink" : "bg-black/5"}`}
                    >
                      <Text className={`text-[13px] font-bold ${actif ? "text-white" : "text-ink"}`}>{g.nom}</Text>
                    </Pressable>
                  );
                })
              : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -16, marginTop: 8 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 12 }}
          >
            {autres.map((c) => (
              <PetiteCarte
                key={c.id}
                ch={c}
                e={etats[c.id]}
                conseille={c.id === conseille?.id}
                onPress={() => choisirChapitre(c.id)}
              />
            ))}
          </ScrollView>
        </>
      ) : null}
    </View>
  );
}
