import { memo } from "react";
/**
 * Un sujet d'olympiade : titre, année, source, puis un bouton par fichier PDF
 * (sujet, corrigé, langue). Chaque bouton ouvre le PDF de la source dans le
 * lecteur de l'appli.
 */
import { FilePdf } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { fileLabel, type OlympiadPaper } from "@/lib/olympiadPapers";
import { openPdf } from "@/lib/openPdf";
import { colors } from "@/lib/theme";

function PaperRowBase({ paper: p, showYear = false }: { paper: OlympiadPaper; showYear?: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const year = p.yearLabel ?? String(p.year);

  return (
    <Surface className="p-4">
      <Text className="text-[15px] font-bold text-ink">
        {showYear || p.yearLabel ? `${p.title[locale]} · ${year}` : p.title[locale]}
      </Text>
      <Text numberOfLines={1} className="mt-0.5 text-xs font-semibold text-brand">
        {ar ? `عبر ${p.source}` : `via ${p.source}`}
      </Text>
      <View className="mt-3 flex-row flex-wrap gap-2">
        {p.files.map((f) => {
          const label = fileLabel(f, locale);
          return (
            <Pressable
              key={f.url}
              onPress={() => openPdf({ url: f.url, title: `${p.title[locale]} ${year} · ${label}`, source: p.source })}
              accessibilityRole="link"
              accessibilityLabel={`${p.title[locale]} ${year}, ${label}, PDF`}
              className="flex-row items-center gap-1.5 rounded-full px-3 py-2 active:scale-[0.96]"
              style={{
                backgroundColor: f.kind === "sujet" ? "rgba(194,65,12,0.1)" : "rgba(21,127,59,0.12)",
              }}
            >
              <FilePdf size={14} weight="fill" color={f.kind === "sujet" ? colors.brand : "#166534"} />
              <Text className="text-[12px] font-semibold" style={{ color: f.kind === "sujet" ? colors.brand : "#166534" }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Surface>
  );
}

// Mémoïsé : taper dans la recherche de la bibliothèque ne redessine pas les lignes inchangées.
export const PaperRow = memo(PaperRowBase);
