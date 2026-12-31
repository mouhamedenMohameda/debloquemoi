/**
 * Les étapes d'une vidéo, en fil vertical : faites (coche verte), en cours
 * (pastille orange et avance), à venir ; à droite, si l'étape est déjà sur le
 * téléphone ou en train d'arriver.
 */
import { Check, CheckCircle, CloudArrowDown } from "phosphor-react-native";
import { ActivityIndicator, Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { colors } from "@/lib/theme";
import { dureeCourte } from "@/lib/videoUi";

export type LigneEtape = { titre: string; duree: number; prete: boolean; charge: boolean };

const FIL = "#eadfd2";

export function Etapes({ etapes, etape, t, vue, onAller, ar }: { etapes: LigneEtape[]; etape: number; t: number; vue: boolean; onAller: (k: number) => void; ar: boolean }) {
  return (
    <Surface className="px-2 py-2">
      {etapes.map((e, k) => {
        const actuelle = k === etape;
        const faite = k < etape || (vue && !actuelle);
        const derniere = k === etapes.length - 1;
        const avance = actuelle && e.duree > 0 ? Math.min(1, t / e.duree) : 0;
        return (
          <Pressable
            key={k}
            onPress={() => onAller(k)}
            accessibilityRole="button"
            accessibilityState={{ selected: actuelle }}
            accessibilityLabel={`${ar ? "المرحلة" : "Étape"} ${k + 1} : ${e.titre}`}
            className="flex-row gap-3 rounded-[20px] px-2 active:bg-ink/5"
            style={actuelle ? { backgroundColor: "rgba(194,65,12,0.06)" } : undefined}
          >
            {/* Fil */}
            <View className="items-center" style={{ width: 30 }}>
              <View style={{ width: 2, height: 12, backgroundColor: k === 0 ? "transparent" : faite || actuelle ? colors.brand2 : FIL }} />
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 30,
                  height: 30,
                  backgroundColor: actuelle ? colors.brand : faite ? "rgba(21,127,59,0.12)" : colors.field,
                }}
              >
                {faite ? (
                  <Check size={15} weight="bold" color={colors.brand2} />
                ) : (
                  <Text className="text-[13px] font-black" style={{ color: actuelle ? "#fff" : colors.muted, fontVariant: ["tabular-nums"] }}>
                    {k + 1}
                  </Text>
                )}
              </View>
              <View style={{ width: 2, flex: 1, minHeight: 12, backgroundColor: derniere ? "transparent" : faite ? colors.brand2 : FIL }} />
            </View>

            <View className="min-w-0 flex-1 justify-center py-3">
              <Text numberOfLines={2} className={actuelle ? "text-[14px] font-extrabold text-ink" : "text-[14px] font-semibold text-ink"}>
                {e.titre}
              </Text>
              <Text className="mt-0.5 text-[12px]" style={{ color: actuelle ? colors.brand : colors.muted }}>
                {actuelle ? `${ar ? "قيد المشاهدة" : "En cours"} · ${dureeCourte(e.duree, ar)}` : dureeCourte(e.duree, ar)}
              </Text>
              {actuelle ? (
                <View className="mt-2 h-1 overflow-hidden rounded-full" style={{ backgroundColor: "rgba(194,65,12,0.14)" }}>
                  <View className="h-full rounded-full" style={{ width: `${Math.round(avance * 100)}%`, backgroundColor: colors.brand }} />
                </View>
              ) : null}
            </View>

            <View className="justify-center pe-1">
              {e.prete ? (
                <CheckCircle size={17} weight="fill" color="rgba(21,127,59,0.55)" />
              ) : e.charge ? (
                <ActivityIndicator size="small" color={colors.brand} />
              ) : (
                <CloudArrowDown size={17} weight="regular" color={colors.fieldIcon} />
              )}
            </View>
          </Pressable>
        );
      })}
    </Surface>
  );
}
