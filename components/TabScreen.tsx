import type { ReactNode, RefObject } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View, type ScrollViewInstance } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { DOCK_SPACE } from "@/components/TabDock";
import { Backdrop } from "@/components/ui";

/** Écran à onglet : fond du site, en-tête, contenu défilant au-dessus du dock. */
export function TabScreen({
  children,
  refreshing,
  onRefresh,
  scroll = true,
  scrollRef,
  overlay,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  scroll?: boolean;
  /** Pour faire défiler l'écran depuis le code (ex. vers la dernière correction). */
  scrollRef?: RefObject<ScrollViewInstance | null>;
  /** Éléments posés au-dessus de l'écran (modales, tiroirs). */
  overlay?: ReactNode;
}) {
  return (
    <View className="flex-1">
      <Backdrop />
      <AppHeader />
      {scroll ? (
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: DOCK_SPACE }}
            keyboardShouldPersistTaps="handled"
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View className="flex-1" style={{ paddingBottom: DOCK_SPACE }}>
          {children}
        </View>
      )}
      {overlay}
    </View>
  );
}
