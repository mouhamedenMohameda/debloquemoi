import "../global.css";

import { useCallback, useState } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SplashIntro } from "@/components/SplashIntro";
import { LanguageProvider } from "@/lib/i18n";
import { useAppFonts } from "@/lib/fonts";
import { SessionProvider } from "@/lib/useSession";

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);
  return (
    <View style={{ flex: 1, backgroundColor: introDone ? "#fff8ef" : "#c2410c" }}>
      {fontsReady && (
        <LanguageProvider>
          <SessionProvider>
            <SafeAreaProvider>
              <StatusBar style={introDone ? "dark" : "light"} />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#fff8ef" } }} />
            </SafeAreaProvider>
          </SessionProvider>
        </LanguageProvider>
      )}
      {!introDone && <SplashIntro ready={fontsReady} onDone={finishIntro} />}
    </View>
  );
}
