import { Redirect, Tabs } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSession } from "@/lib/useSession";
import { useTranslation } from "@/lib/i18n";
import { TabDock } from "@/components/TabDock";

export default function TabsLayout() {
  const { user, loading } = useSession();
  const { t } = useTranslation();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#5b4dff" />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;
  if (user.must_change_password) return <Redirect href="/(auth)/change-password" />;

  return (
    <Tabs
      tabBar={(props) => <TabDock {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "#f6f5fb" } }}
    >
      {/* Même ordre que le dock du site : Accueil, Annales, Recharger, Parrainage, Compte. */}
      <Tabs.Screen name="home" options={{ title: t.nav.home }} />
      <Tabs.Screen name="annales" options={{ title: t.nav.annales }} />
      <Tabs.Screen name="topup" options={{ title: t.nav.topup }} />
      <Tabs.Screen name="referrals" options={{ title: t.nav.referrals }} />
      <Tabs.Screen name="profile" options={{ title: t.nav.profile }} />
      {/* Hors dock : historique (bouton de l'accueil), banque d'exercices (depuis les annales). */}
      <Tabs.Screen name="history" options={{ href: null }} />
      <Tabs.Screen name="exercises" options={{ href: null }} />
    </Tabs>
  );
}
