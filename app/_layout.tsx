import "../global.css";

import { useCallback, useState } from "react";
import { Platform, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AlertTap } from "@/components/AlertTap";
import { SansCompte } from "@/components/CompteInvite";
import { SplashIntro } from "@/components/SplashIntro";
import { LanguageProvider } from "@/lib/i18n";
import { useAppFonts } from "@/lib/fonts";
import { SessionProvider } from "@/lib/useSession";

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  return (
    <View style={{ flex: 1, backgroundColor: "#fff8ef" }}>
      {fontsReady && (
        <LanguageProvider>
          <SessionProvider>
            <SafeAreaProvider>
              <StatusBar style="dark" />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#fff8ef" } }} />
              {Platform.OS !== "web" && <AlertTap />}
              <SansCompte />
            </SafeAreaProvider>
          </SessionProvider>
        </LanguageProvider>
      )}
      {!introDone && <SplashIntro ready={fontsReady} onDone={finishIntro} />}
    </View>
  );
}
