import { Redirect, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Tabs } from "expo-router/js-tabs";
import { ActivityIndicator, View } from "react-native";
import { motifEnAttente } from "@/lib/api";
import { useSession } from "@/lib/useSession";
import { useTranslation } from "@/lib/i18n";
import { TabDock } from "@/components/TabDock";

export default function TabsLayout() {
  const { user, loading } = useSession();
  const { t } = useTranslation();
  const router = useRouter();
  const avant = useRef(user);

  // Sans compte, les onglets restent ouverts. Mais une session fermée par le
  // serveur (ouverte sur un autre appareil…) mène à la connexion, qui dit pourquoi.
  useEffect(() => {
    if (avant.current && !user && motifEnAttente()) router.push("/(auth)/login");
    avant.current = user;
  }, [user, router]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#c2410c" />
      </View>
    );
  }
  if (user?.must_change_password) return <Redirect href="/(auth)/change-password" />;

  return (
    <Tabs
      tabBar={(props) => <TabDock {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "#fff8ef" } }}
    >
      {/* Même ordre que le dock du site : Accueil, Entraînement, Annales, Recharger, Parrainage, Compte ; la Bibliothèque suit les annales. */}
      <Tabs.Screen name="home" options={{ title: t.nav.home }} />
      {/* Bac blanc du jour : dans le dock seulement quand la bêta est ouverte à ce compte (TabDock). */}
      <Tabs.Screen name="entrainement" options={{ title: t.nav.entrainement }} />
      <Tabs.Screen name="annales" options={{ title: t.nav.annales }} />
      <Tabs.Screen name="library" options={{ title: t.nav.library }} />
      <Tabs.Screen name="topup" options={{ title: t.nav.topup }} />
      <Tabs.Screen name="referrals" options={{ title: t.nav.referrals }} />
      <Tabs.Screen name="profile" options={{ title: t.nav.profile }} />
      {/* Hors dock : historique dans le tiroir de l'Accueil. Pas de banque d'exercices : comme sur le site, les annales montrent l'énoncé et la correction sur place. */}
    </Tabs>
  );
}
