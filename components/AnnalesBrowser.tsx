/**
 * « Parcourir les annales » : une seule carte pour toutes les matières.
 * Un sélecteur Maths / Physique-chimie / SVT, puis une ligne d'années qui défile de
 * côté (YearStrip), puis le contenu de l'année juste dessous.
 *
 * Les panneaux restent montés (les autres cachés) pour garder l'année ouverte
 * quand l'élève passe d'une matière à l'autre.
 */
import { CalendarBlank } from "phosphor-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { BacBrowse } from "@/components/BacBrowse";
import { BacBrowsePc } from "@/components/BacBrowsePc";
import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { colors } from "@/lib/theme";

type Matiere = "math" | "pc" | "svt";

export function AnnalesBrowser({ filiere }: { filiere: string }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [matiere, setMatiere] = useState<Matiere>("math");

  const tabs: { id: Matiere; label: string }[] = [
    { id: "math", label: ar ? "الرياضيات" : "Maths" },
    { id: "pc", label: ar ? "الفيزياء والكيمياء" : "Physique-chimie" },
    { id: "svt", label: ar ? "العلوم الطبيعية" : "SVT" },
  ];

  return (
    <Surface className="mt-4 p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <CalendarBlank size={21} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[17px] font-bold text-ink">{ar ? "تصفّح الحوليات" : "Parcourir les annales"}</Text>
          <Text className="text-xs text-muted">
            {matiere === "math"
              ? ar
                ? `شعبة ${filiere} · الموضوع PDF والتصحيحات`
                : `Série ${filiere} · sujet en PDF et corrections`
              : ar
                ? `شعبة ${filiere} · المواضيع والتصحيحات بصيغة PDF`
                : `Série ${filiere} · sujets et corrigés en PDF`}
          </Text>
        </View>
      </View>

      {/* Matière */}
      <View className="mt-4 flex-row rounded-full p-1" style={{ backgroundColor: colors.field }} accessibilityRole="tablist">
        {tabs.map((t) => {
          const on = t.id === matiere;
          return (
            <Pressable
              key={t.id}
              onPress={() => setMatiere(t.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              className="flex-1 items-center rounded-full py-2 active:scale-[0.98]"
              style={on ? { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 } : undefined}
            >
              <Text numberOfLines={1} className="text-[13px] font-semibold" style={{ color: on ? colors.brand : colors.muted }}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={matiere === "math" ? undefined : { display: "none" }}>
        <BacBrowse filiere={filiere} embedded />
      </View>
      <View style={matiere === "pc" ? undefined : { display: "none" }}>
        <BacBrowsePc filiere={filiere} matiere="pc" embedded />
      </View>
      <View style={matiere === "svt" ? undefined : { display: "none" }}>
        <BacBrowsePc filiere={filiere} matiere="svt" embedded />
      </View>
    </Surface>
  );
}
