/**
 * Bibliothèque BacUp : les meilleures ressources gratuites, triées pour le bac
 * C et D et les olympiades.
 *
 *   1er appui : « Bac C/D » ou « Olympiades », puis une rubrique (pastilles).
 *   2e appui  : une fiche, ouverte dans le navigateur intégré.
 *
 * Le catalogue (lib/libraryCatalog.ts) est livré avec l'appli : tout se
 * parcourt sans connexion. Chaque fiche est un lien crédité vers sa source.
 */
import { Books, GraduationCap, MagnifyingGlass, Trophy, X } from "phosphor-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { LibraryCard } from "@/components/LibraryCard";
import { TabScreen } from "@/components/TabScreen";
import { Surface, Text, TextInput } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import {
  resourcesFor,
  searchLibrary,
  SECTION_LABEL,
  SECTION_ORDER,
  TRACK_LABEL,
  type LibrarySection,
  type LibraryTrack,
} from "@/lib/library";
import { colors, shadowSoft } from "@/lib/theme";
import { useSession } from "@/lib/useSession";

export default function Library() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const { user } = useSession();
  const filiere = user?.bac_filiere === "C" || user?.bac_filiere === "D" ? user.bac_filiere : null;

  const [track, setTrack] = useState<LibraryTrack>("bac");
  const [section, setSection] = useState<LibrarySection | null>(null);
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;

  const items = useMemo(
    () => (searching ? searchLibrary(query) : resourcesFor(track, { section, filiere })),
    [searching, query, track, section, filiere],
  );

  function pickTrack(t: LibraryTrack) {
    setTrack(t);
    setSection(null);
  }

  return (
    <TabScreen>
      {/* En-tête */}
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-[17px]" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <Books size={26} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-2xl font-extrabold text-ink">{ar ? "مكتبة BacUp" : "Bibliothèque"}</Text>
          <Text className="text-[13px] text-muted">
            {ar
              ? "أفضل المراجع المجانية، مرتّبة للباك C و D والأولمبياد."
              : "Les meilleures ressources gratuites, triées pour le bac C et D et les olympiades."}
          </Text>
        </View>
      </View>

      {/* Recherche */}
      <View className="mt-5 flex-row items-center rounded-[19px] bg-white/90 ps-4 pe-2" style={shadowSoft}>
        <MagnifyingGlass size={20} weight="bold" color={colors.fieldIcon} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          accessibilityLabel={ar ? "ابحث في المكتبة" : "Chercher dans la bibliothèque"}
          placeholder={ar ? "تكامل، الأولمبياد الإفريقية 2015…" : "Intégrale, PAMO 2015…"}
          placeholderTextColor={colors.placeholder}
          className="flex-1 px-3 py-4 text-[15px] text-ink"
          style={{ outlineStyle: "none" } as object}
        />
        {searching ? (
          <Pressable
            onPress={() => setQuery("")}
            accessibilityLabel={ar ? "مسح البحث" : "Effacer la recherche"}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-ink/5"
          >
            <X size={16} weight="bold" color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {searching ? null : (
        <>
          {/* Objectif : Bac C/D ou Olympiades */}
          <View className="mt-5 flex-row gap-1.5 rounded-[20px] p-1.5" style={{ backgroundColor: colors.field }}>
            {(["bac", "olympiades"] as const).map((t) => {
              const active = track === t;
              const Ico = t === "bac" ? GraduationCap : Trophy;
              return (
                <Pressable
                  key={t}
                  onPress={() => pickTrack(t)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl py-3 active:scale-[0.98]"
                  style={active ? { backgroundColor: "#fff", ...shadowSoft } : undefined}
                >
                  <Ico size={18} weight={active ? "fill" : "regular"} color={active ? colors.brand : colors.muted} />
                  <Text className="text-[15px] font-bold" style={{ color: active ? colors.ink : colors.muted }}>
                    {TRACK_LABEL[t][locale]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Rubriques */}
          <View className="mt-3 flex-row flex-wrap gap-2">
            <SectionChip label={ar ? "الكل" : "Tout"} active={section === null} onPress={() => setSection(null)} />
            {SECTION_ORDER[track].map((s) => (
              <SectionChip key={s} label={SECTION_LABEL[s][locale]} active={section === s} onPress={() => setSection(s)} />
            ))}
          </View>
          {track === "bac" && filiere ? (
            <Text className="mt-2 px-1 text-xs text-muted">
              {ar ? `الحوليات المعروضة: شعبة ${filiere}.` : `Annales affichées : série ${filiere}.`}
            </Text>
          ) : null}
        </>
      )}

      {/* Fiches */}
      <View className="mt-4 gap-3">
        {items.length === 0 ? (
          <Surface className="flex-row items-center gap-3 p-4">
            <MagnifyingGlass size={22} weight="duotone" color={colors.muted} />
            <Text className="flex-1 text-sm text-muted">
              {ar ? "لا توجد مراجع بهذه الكلمات." : "Aucune ressource ne correspond à ces mots."}
            </Text>
          </Surface>
        ) : (
          items.map((r) => (
            <View key={r.id} className="gap-1.5">
              {searching || section === null ? (
                <Text className="px-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                  {searching ? `${TRACK_LABEL[r.track][locale]} · ` : ""}
                  {SECTION_LABEL[r.section][locale]}
                </Text>
              ) : null}
              <LibraryCard resource={r} />
            </View>
          ))
        )}
      </View>

      <Text className="mt-5 px-1 text-center text-[11px] leading-4 text-muted">
        {ar
          ? "كل بطاقة تفتح موقع مصدرها. المكتبة تعمل دون اتصال، وفتح المرجع فقط يستهلك بياناتك."
          : "Chaque fiche ouvre le site de sa source. La bibliothèque se consulte sans connexion ; seule l'ouverture d'une ressource utilise tes données."}
      </Text>
    </TabScreen>
  );
}

function SectionChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className="rounded-full px-4 py-2 active:scale-[0.96]"
      style={{ backgroundColor: active ? colors.ink : "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: active ? colors.ink : colors.line }}
    >
      <Text className="text-[13px] font-semibold" style={{ color: active ? "#fff" : colors.ink }}>
        {label}
      </Text>
    </Pressable>
  );
}
