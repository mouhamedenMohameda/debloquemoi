/**
 * Fiche d'un cours libre : titre de l'auteur, source, crédit (auteur et
 * licence, comme la licence le demande) et ouverture dans l'appli (PDF) ou
 * dans le navigateur intégré (page web).
 */
import { ArrowSquareOut, Article, FilePdf } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { LICENCE_URL, type OpenCourse } from "@/lib/openCourses";
import { openPdf } from "@/lib/openPdf";
import { openResource } from "@/lib/openResource";
import { colors } from "@/lib/theme";

function Tag({ label }: { label: string }) {
  return (
    <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: colors.field }}>
      <Text className="text-[11px] font-semibold" style={{ color: colors.muted }}>
        {label}
      </Text>
    </View>
  );
}

export function CourseCard({ course: c }: { course: OpenCourse }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const pdf = c.format === "pdf";
  const Icon = pdf ? FilePdf : Article;

  function open() {
    if (pdf) openPdf({ url: c.url, title: c.title, source: c.source });
    else void openResource(c.url);
  }

  return (
    <Pressable onPress={open} accessibilityRole="link" accessibilityLabel={`${c.title}, ${c.author}, ${c.licence}`} className="active:scale-[0.98]">
      <Surface className="p-4">
        <View className="flex-row items-start gap-3">
          <View
            className="h-11 w-11 items-center justify-center rounded-2xl"
            style={{ backgroundColor: pdf ? "rgba(194,65,12,0.1)" : "rgba(14,165,233,0.1)" }}
          >
            <Icon size={22} weight="duotone" color={pdf ? colors.brand : "#0284c7"} />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-[15px] font-bold text-ink">{c.title}</Text>
            <Text numberOfLines={1} className="mt-0.5 text-xs font-semibold text-brand">
              {ar ? `عبر ${c.source}` : `via ${c.source}`}
            </Text>
          </View>
          {pdf ? null : <ArrowSquareOut size={18} weight="bold" color={colors.muted} />}
        </View>

        {/* Crédit obligatoire : auteur et licence, la licence ouvre son texte. */}
        <View className="mt-2.5 flex-row flex-wrap items-center gap-x-1">
          <Text className="text-[13px] text-ink">
            {ar ? "تأليف " : "Par "}
            <Text className="text-[13px] font-semibold text-ink">{c.author}</Text>
            {" · "}
          </Text>
          <Pressable onPress={() => void openResource(LICENCE_URL[c.licence])} accessibilityRole="link" hitSlop={6}>
            <Text className="text-[13px] font-semibold underline" style={{ color: colors.muted }}>
              {c.licence}
            </Text>
          </Pressable>
        </View>

        {c.note ? <Text className="mt-1.5 text-[12px] leading-[18px] text-muted">{c.note[locale]}</Text> : null}

        <View className="mt-3 flex-row flex-wrap items-center gap-1.5">
          <Tag label="FR" />
          <Tag label={pdf ? "PDF" : ar ? "موقع" : "Page web"} />
          <Tag label={c.level === "prepa" ? (ar ? "مستوى تحضيري" : "Niveau prépa") : ar ? "مستوى الثانوي" : "Niveau lycée"} />
        </View>
      </Surface>
    </Pressable>
  );
}
