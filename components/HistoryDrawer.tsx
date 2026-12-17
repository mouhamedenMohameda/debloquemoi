import { Checks, ClockCounterClockwise, Lightbulb, Plus, Sparkle, Trash, X } from "phosphor-react-native";
import { Alert, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandButton, Text } from "@/components/ui";
import { previewDirection, questionsLabel } from "@/lib/archivePreview";
import { relativeTime, sessionTitle, type SavedSession } from "@/lib/history";
import { useTranslation } from "@/lib/i18n";
import { APP_SUBJECTS, SUBJECTS } from "@/lib/subjects";
import { colors, shadowSoft } from "@/lib/theme";

/** Retire l'emoji de tête des libellés traduits (l'icône est dessinée à part). */
export function noEmoji(s: string): string {
  return s.replace(/^[^\p{L}\p{N}«"(]+/u, "").trim();
}

/** Tiroir « Historique » de l'accueil du site : sessions enregistrées sur l'appareil. */
export function HistoryDrawer({
  visible,
  sessions,
  currentId,
  onClose,
  onOpen,
  onDelete,
  onNew,
}: {
  visible: boolean;
  sessions: SavedSession[];
  currentId: string | null;
  onClose: () => void;
  onOpen: (s: SavedSession) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const list = [...sessions]
    .filter((s) => APP_SUBJECTS.some((x) => x.id === s.subjectId))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  function confirmDelete(id: string) {
    if (Platform.OS === "web") {
      if (globalThis.confirm?.(t.home.confirmDeleteSession)) onDelete(id);
      return;
    }
    Alert.alert(t.home.confirmDeleteSession, undefined, [
      { text: t.common.cancel, style: "cancel" },
      { text: t.home.toastDelete, style: "destructive", onPress: () => onDelete(id) },
    ]);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 flex-row" style={{ backgroundColor: "rgba(27,27,31,0.3)" }}>
        <Pressable className="flex-1" onPress={onClose} accessibilityLabel={t.common.close} />
        <View
          className="w-[88%] max-w-[400px] bg-background"
          style={{ paddingTop: insets.top, paddingBottom: insets.bottom, borderTopStartRadius: 32, borderBottomStartRadius: 32 }}
        >
          <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
            <View className="flex-1 flex-row items-center gap-2.5">
              <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                <ClockCounterClockwise size={22} weight="duotone" color={colors.brand} />
              </View>
              <Text className="text-lg font-bold text-ink">{noEmoji(t.home.historyTitle)}</Text>
              <View className="rounded-full px-2 py-1" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
                <Text className="text-xs font-semibold text-muted">{list.length}</Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityLabel={t.common.close}
              className="h-10 w-10 items-center justify-center rounded-full bg-white active:scale-[0.96]"
              style={shadowSoft}
            >
              <X size={18} weight="bold" color={colors.muted} />
            </Pressable>
          </View>

          <View className="px-5 pb-3">
            <BrandButton label={noEmoji(t.home.btnNewSession)} onPress={onNew} icon={<Plus size={18} weight="bold" color="#fff" />} />
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24, gap: 8 }}>
            {list.length === 0 ? (
              <View className="items-center px-5 py-14">
                <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
                  <ClockCounterClockwise size={28} weight="duotone" color={colors.muted} />
                </View>
                <Text className="text-center text-sm text-muted">{noEmoji(t.home.historyEmpty)}</Text>
              </View>
            ) : (
              list.map((s) => {
                const subj = SUBJECTS.find((x) => x.id === s.subjectId);
                const subjName = subj ? noEmoji(t.subjects[subj.id as keyof typeof t.subjects] || subj.name) : "•";
                // Le chapitre dit plus que la matière (toujours la même ici).
                const chap = s.chapterId !== "autre" ? subj?.chapters.find((c) => c.id === s.chapterId) : undefined;
                const chapName = chap ? noEmoji(t.chapters[chap.id as keyof typeof t.chapters] || chap.name) : subjName;
                const title = sessionTitle(s, ar ? "(فارغ)" : "(vide)");
                const dir = previewDirection(title);
                const active = s.id === currentId;
                const explain = s.mode === "explain";
                return (
                  <View
                    key={s.id}
                    className="flex-row overflow-hidden rounded-[20px] bg-white/90"
                    style={[shadowSoft, { borderWidth: 1, borderColor: active ? "rgba(194,65,12,0.4)" : colors.line }]}
                  >
                    <Pressable onPress={() => onOpen(s)} className="flex-1 flex-row items-start gap-3 px-3.5 py-3 active:opacity-80">
                      <View
                        className="mt-0.5 h-9 w-9 items-center justify-center rounded-xl"
                        style={{ backgroundColor: explain ? "rgba(255,210,63,0.2)" : "rgba(194,65,12,0.1)" }}
                      >
                        {explain ? <Checks size={18} weight="bold" color="#d97706" /> : <Lightbulb size={18} weight="fill" color={colors.brand} />}
                      </View>
                      <View className="min-w-0 flex-1">
                        <View className="flex-row items-center gap-2">
                          <View className="shrink rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(194,65,12,0.08)" }}>
                            <Text numberOfLines={1} className="text-[11px] font-semibold" style={{ color: colors.brand }}>{chapName}</Text>
                          </View>
                          <View className="flex-1" />
                          <Text className="text-[11px] font-semibold text-muted/70">{relativeTime(s.updatedAt, t.home, locale)}</Text>
                        </View>
                        {/* Un énoncé en français se lit de gauche à droite, même dans l'interface en arabe. */}
                        <View style={{ direction: dir }}>
                          <Text numberOfLines={2} className="mt-1 text-[13px] font-medium leading-[18px] text-ink" style={{ writingDirection: dir, textAlign: "auto" }}>
                            {title}
                          </Text>
                        </View>
                        <View className="mt-1 flex-row items-center gap-1">
                          <Sparkle size={12} weight="fill" color={colors.brand} />
                          <Text className="text-[11px] text-muted">{questionsLabel(s.groups.length, locale)}</Text>
                        </View>
                      </View>
                    </Pressable>
                    <Pressable
                      onPress={() => confirmDelete(s.id)}
                      accessibilityLabel={t.home.toastDelete}
                      className="justify-center px-3.5 active:bg-rose/10"
                    >
                      <Trash size={18} weight="bold" color="rgba(107,106,133,0.5)" />
                    </Pressable>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
