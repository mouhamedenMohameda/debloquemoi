/**
 * « Pour aller plus loin » sous une correction : le recueil d'annales corrigées
 * de la série de l'élève (PDF), puis un lien vers la Bibliothèque entière.
 */
import { useRouter } from "expo-router";
import { ArrowRight, Books } from "phosphor-react-native";
import { I18nManager, Pressable, View } from "react-native";

import { LibraryCard } from "@/components/LibraryCard";
import { Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { suggestionsAfterCorrection } from "@/lib/library";
import { colors } from "@/lib/theme";

export function FurtherReading({ filiere }: { filiere: "C" | "D" | null }) {
  const router = useRouter();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const picks = suggestionsAfterCorrection(filiere);
  if (picks.length === 0) return null;

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2 px-1">
        <Books size={18} weight="duotone" color={colors.brand} />
        <Text className="flex-1 text-[15px] font-bold text-ink">
          {picks.length === 1
            ? ar ? "للتعمّق أكثر: مرجع مختار" : "Pour aller plus loin : une ressource choisie"
            : ar ? `للتعمّق أكثر: ${picks.length} مراجع مختارة` : `Pour aller plus loin : ${picks.length} ressources choisies`}
        </Text>
      </View>
      {picks.map((r) => (
        <LibraryCard key={r.id} resource={r} compact />
      ))}
      <Pressable
        onPress={() => router.navigate("/(tabs)/library")}
        accessibilityRole="link"
        className="flex-row items-center gap-1.5 self-start px-1 py-1 active:opacity-70"
      >
        <Text className="text-[13px] font-semibold text-brand">{ar ? "كل المكتبة" : "Toute la bibliothèque"}</Text>
        <View style={I18nManager.isRTL ? { transform: [{ rotate: "180deg" }] } : undefined}>
          <ArrowRight size={14} weight="bold" color={colors.brand} />
        </View>
      </Pressable>
    </View>
  );
}
