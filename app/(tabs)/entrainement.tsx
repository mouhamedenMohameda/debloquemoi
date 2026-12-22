import { useFocusEffect, useNavigation } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, View, type ScrollViewInstance } from "react-native";

import { Entrainement, type Vue } from "@/components/bacBlanc/Entrainement";
import { TabScreen } from "@/components/TabScreen";
import { Surface, Text } from "@/components/ui";
import { jourDe } from "@/lib/bacBlanc";
import { useBacBlanc } from "@/lib/bacBlancStore";
import { colors } from "@/lib/theme";

/** Onglet Entraînement : le bac blanc du jour (voir components/bacBlanc/Entrainement.tsx). */
export default function EntrainementScreen() {
  const { banque, etats, chapitre, recharger, majChapitre, choisirChapitre } = useBacBlanc();
  const [vue, setVue] = useState<Vue>("accueil");
  const [rafraichit, setRafraichit] = useState(false);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const navigation = useNavigation();
  // Le jour change si l'appli reste ouverte après minuit : recalculé à chaque ouverture de l'onglet.
  const [maintenant, setMaintenant] = useState(() => new Date());
  const jour = useMemo(() => jourDe(maintenant), [maintenant]);

  useFocusEffect(
    useCallback(() => {
      setMaintenant(new Date());
      void recharger();
    }, [recharger]),
  );

  // Toucher l'onglet déjà ouvert ramène à l'accueil du chapitre.
  useEffect(() => {
    // @ts-expect-error tabPress n'est pas dans le type générique de useNavigation
    return navigation.addListener("tabPress", () => setVue("accueil"));
  }, [navigation]);

  const ouvrir = useCallback((v: Vue) => {
    setVue(v);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  let contenu;
  if (!banque || (banque.acces && banque.chapitres.length > 0 && !etats)) {
    contenu = (
      <View className="items-center py-16">
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  } else if (!banque.acces || banque.chapitres.length === 0) {
    contenu = (
      <Surface className="items-center px-5 py-10">
        <Text className="text-center text-[18px] font-extrabold text-ink">Bac blanc du jour</Text>
        <Text className="mt-2 text-center text-[14px] text-muted">
          {banque.acces ? "Aucune question n'est encore prête." : "L'entraînement quotidien n'est pas encore ouvert à ton compte."}
        </Text>
      </Surface>
    );
  } else {
    contenu = (
      <Entrainement
        chapitres={banque.chapitres}
        apercu={banque.apercu}
        etats={etats ?? {}}
        chapitreId={chapitre}
        jour={jour}
        vue={vue}
        setVue={ouvrir}
        majChapitre={majChapitre}
        choisirChapitre={choisirChapitre}
      />
    );
  }

  return (
    <TabScreen
      scrollRef={scrollRef}
      refreshing={rafraichit}
      onRefresh={() => {
        setRafraichit(true);
        setMaintenant(new Date());
        void recharger(true).finally(() => setRafraichit(false));
      }}
    >
      {contenu}
    </TabScreen>
  );
}
