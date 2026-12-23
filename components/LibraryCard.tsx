/**
 * Fiche d'une ressource de la Bibliothèque : titre BacUp, conseil, source
 * visible, étiquettes (langue, type, corrigé, format) et ouverture dans le
 * navigateur intégré (ou le lecteur PDF de l'appli pour un PDF).
 */
import {
  ArrowSquareOut,
  BookOpenText,
  ChalkboardTeacher,
  Exam,
  FilePdf,
  PlayCircle,
  SealCheck,
  Star,
  WifiHigh,
  type IconProps,
} from "phosphor-react-native";
import { memo, type ComponentType } from "react";
import { Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { formatLine, isHeavy, KIND_LABEL, type LibraryResource } from "@/lib/library";
import { openPdf } from "@/lib/openPdf";
import { openResource } from "@/lib/openResource";
import { colors } from "@/lib/theme";

function iconFor(r: LibraryResource): { Icon: ComponentType<IconProps>; bg: string; fg: string } {
  if (r.format === "video" || r.kinds[0] === "video") return { Icon: PlayCircle, bg: "rgba(180,35,24,0.1)", fg: colors.rose };
  if (r.format === "pdf") return { Icon: FilePdf, bg: "rgba(194,65,12,0.1)", fg: colors.brand };
  if (r.kinds.includes("sujets")) return { Icon: Exam, bg: "rgba(21,127,59,0.15)", fg: "#15803d" };
  if (r.kinds[0] === "cours") return { Icon: ChalkboardTeacher, bg: "rgba(14,165,233,0.1)", fg: "#0284c7" };
  return { Icon: BookOpenText, bg: "rgba(255,210,63,0.25)", fg: "#b45309" };
}

function Tag({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "green" }) {
  const green = tone === "green";
  return (
    <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: green ? "rgba(21,127,59,0.15)" : colors.field }}>
      <Text className="text-[11px] font-semibold" style={{ color: green ? "#166534" : colors.muted }}>
        {label}
      </Text>
    </View>
  );
}

function LibraryCardBase({ resource: r, compact = false }: { resource: LibraryResource; compact?: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const { Icon, bg, fg } = iconFor(r);
  const heavy = isHeavy(r);

  return (
    <Pressable
      onPress={() => (r.format === "pdf" ? openPdf({ url: r.url, title: r.title[locale], source: r.source }) : void openResource(r.url))}
      accessibilityRole="link"
      accessibilityLabel={`${r.title[locale]}, ${ar ? "عبر" : "via"} ${r.source}`}
      className="active:scale-[0.98]"
    >
      <Surface className="p-4">
        <View className="flex-row items-start gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: bg }}>
            <Icon size={22} weight="duotone" color={fg} />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-[15px] font-bold text-ink">{r.title[locale]}</Text>
            <Text numberOfLines={1} className="mt-0.5 text-xs font-semibold text-brand">
              {ar ? `عبر ${r.source}` : `via ${r.source}`}
            </Text>
          </View>
          <ArrowSquareOut size={18} weight="bold" color={colors.muted} />
        </View>

        {compact ? null : <Text className="mt-2.5 text-[13px] leading-5 text-muted">{r.advice[locale]}</Text>}

        <View className="mt-3 flex-row flex-wrap items-center gap-1.5">
          <Tag label={r.langs.join(" · ")} />
          {r.kinds.slice(0, compact ? 1 : 3).map((k) => (
            <Tag key={k} label={KIND_LABEL[k][locale]} />
          ))}
          {r.corrected ? (
            <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(21,127,59,0.15)" }}>
              <SealCheck size={12} weight="fill" color="#166534" />
              <Text className="text-[11px] font-semibold" style={{ color: "#166534" }}>
                {ar ? "مع التصحيح" : "Avec corrigé"}
              </Text>
            </View>
          ) : null}
          <Tag label={formatLine(r, locale)} />
          {compact ? null : (
            <View className="flex-row items-center gap-0.5 ps-1" accessibilityLabel={`${r.stars}/5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={11} weight={i < r.stars ? "fill" : "regular"} color={i < r.stars ? "#d97706" : colors.fieldIcon} />
              ))}
            </View>
          )}
        </View>

        {heavy && !compact ? (
          <View className="mt-2.5 flex-row items-center gap-1.5">
            <WifiHigh size={13} weight="bold" color="#b45309" />
            <Text className="flex-1 text-[11px] text-amber-700">
              {r.format === "video"
                ? ar ? "فيديوهات: يُفضّل استعمال الواي فاي." : "Vidéos : préfère le Wi-Fi."
                : ar ? "ملف كبير: يُفضّل استعمال الواي فاي." : "Gros fichier : préfère le Wi-Fi."}
            </Text>
          </View>
        ) : null}
      </Surface>
    </Pressable>
  );
}

// Mémoïsé : taper dans la recherche de la bibliothèque ne redessine pas les lignes inchangées.
export const LibraryCard = memo(LibraryCardBase);
