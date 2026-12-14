import type { ReactNode } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { DOCK_SPACE } from "@/components/TabDock";
import { Backdrop } from "@/components/ui";

/** Écran à onglet : fond du site, en-tête, contenu défilant au-dessus du dock. */
export function TabScreen({
  children,
  refreshing,
  onRefresh,
  scroll = true,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  scroll?: boolean;
}) {
  return (
    <View className="flex-1">
      <Backdrop />
      <AppHeader />
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: DOCK_SPACE }}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View className="flex-1" style={{ paddingBottom: DOCK_SPACE }}>
          {children}
        </View>
      )}
    </View>
  );
}
