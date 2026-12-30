/**
 * Fiche d'une vidéo par notion dans la Bibliothèque (onglet Cours, sous son
 * chapitre) : titre, durée, nombre d'étapes, poids à télécharger, et un mot
 * quand elle est déjà sur le téléphone. Ouvre l'écran de la vidéo.
 */
import { router } from "expo-router";
import { CheckCircle, PlayCircle } from "phosphor-react-native";
import { memo } from "react";
import { Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { colors } from "@/lib/theme";
import { consignesDe, dureeTexte, mo, titreDe, type ResumeVideo } from "@/lib/videos";

function VideoCardBase({ video: v, surTelephone }: { video: ResumeVideo; surTelephone: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const titre = titreDe(v, ar);
  const consignes = consignesDe(v, ar);
  const poids = v.octets[v.qualites[0]];
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/video/[id]", params: { id: v.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${ar ? "فيديو" : "Vidéo"} : ${titre}`}
      className="active:scale-[0.98]"
    >
      <Surface className="p-4">
        <View className="flex-row items-start gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
            <PlayCircle size={24} weight="duotone" color={colors.brand} />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-[15px] font-bold text-ink">{titre}</Text>
            <Text className="mt-0.5 text-xs text-muted">
              {[
                dureeTexte(v.duree, ar),
                ar ? `${v.etapes} مراحل` : `${v.etapes} étapes`,
                poids ? (ar ? `${mo(poids, true)} للتنزيل` : `${mo(poids)} à télécharger`) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
          {surTelephone ? <CheckCircle size={20} weight="fill" color={colors.brand2} /> : null}
        </View>
        {consignes ? (
          <Text numberOfLines={2} className="mt-2.5 text-[13px] leading-[19px] text-ink">
            {consignes}
          </Text>
        ) : null}
      </Surface>
    </Pressable>
  );
}

export const VideoCard = memo(VideoCardBase);
