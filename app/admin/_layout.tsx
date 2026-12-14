import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useSession } from "@/lib/useSession";

/**
 * Espace admin : visible seulement pour un compte admin.
 * Un élève (dont le compte de démonstration App Store) est renvoyé à l'accueil.
 * Le serveur refuse de toute façon ces routes à un non-admin (403).
 */
export default function AdminLayout() {
  const { user, loading } = useSession();
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#c2410c" />
      </View>
    );
  }
  if (!user) return <Redirect href="/(auth)/login" />;
  if (!user.is_admin) return <Redirect href="/(tabs)/home" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#fff8ef" } }} />;
}
