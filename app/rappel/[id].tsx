/**
 * Fiche de rappel de 5e ou 6e, ouverte depuis la ligne « voir le rappel »
 * d'une correction. Le contenu est dans l'appli (lib/rappels.ts) : pas de
 * passage par le navigateur, et ça marche hors connexion.
 */
import { CaretLeft, CaretRight } from "phosphor-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MathMarkdown } from "@/components/MathMarkdown";
import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { rappelParId } from "@/lib/rappels";
import { colors, shadowSoft } from "@/lib/theme";

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default function RappelScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const rappel = rappelParId(one(params.id));
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const insets = useSafeAreaInsets();
  const Back = ar ? CaretRight : CaretLeft;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background, paddingTop: insets.top }}>
      <View className="flex-row items-center gap-2 px-3 pb-2 pt-1">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/home"))}
          accessibilityRole="button"
          accessibilityLabel={ar ? "رجوع" : "Retour"}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/90 active:scale-[0.95]"
          style={shadowSoft}
        >
          <Back size={20} weight="bold" color={colors.ink} />
        </Pressable>
        <View className="min-w-0 flex-1 px-1">
          <Text numberOfLines={2} className="text-[15px] font-bold text-ink">
            {rappel ? rappel.titre : "Rappel"}
          </Text>
          {rappel ? (
            <Text numberOfLines={1} className="text-xs font-semibold text-brand">
              {`Rappel de ${rappel.niveau}`}
            </Text>
          ) : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}>
        <Surface className="p-5">
          {rappel ? (
            <>
              <Text className="mb-2 text-xs italic text-muted">{rappel.manuel}</Text>
              <MathMarkdown markdown={rappel.contenu} />
            </>
          ) : (
            <Text className="text-ink">Ce rappel n'existe pas.</Text>
          )}
        </Surface>
      </ScrollView>
    </View>
  );
}
