import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BookOpenText, Books, Gift, House, UserCircle, Wallet } from "phosphor-react-native";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { colors } from "@/lib/theme";

const ICONS = { home: House, annales: BookOpenText, library: Books, topup: Wallet, referrals: Gift, profile: UserCircle } as const;
type TabName = keyof typeof ICONS;
/** L'onglet Recharger n'apparaît que pour un admin (et jamais sur iPhone). */
const ALL_TABS: TabName[] = ["home", "annales", "library", "topup", "referrals", "profile"];

/** Hauteur réservée en bas des écrans pour ne pas passer sous le dock. */
export const DOCK_SPACE = 104;

/** Dock flottant du site (NavBar mobile) : icône + libellé court. */
export function TabDock({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const canBuy = useCanBuyCredits();
  const dockTabs = canBuy ? ALL_TABS : ALL_TABS.filter((n) => n !== "topup");
  const labels: Record<TabName, string> = {
    home: t.nav.home,
    annales: t.nav.annales,
    library: t.nav.library,
    topup: t.nav.topup,
    referrals: t.nav.referrals,
    profile: t.nav.profile,
  };
  const current = state.routes[state.index]?.name;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 12, right: 12, bottom: 12 + insets.bottom }}
    >
      <View
        className="flex-row items-center justify-around rounded-[26px] border border-white/60 px-1.5 py-1.5"
        style={{
          backgroundColor: "rgba(255,255,255,0.92)",
          shadowColor: "#1b1b1f",
          shadowOpacity: 0.18,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 12 },
          elevation: 10,
        }}
      >
        {dockTabs.map((name) => {
          const route = state.routes.find((r) => r.name === name);
          if (!route) return null;
          const active = current === name;
          const Ico = ICONS[name];
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={labels[name]}
              onPress={() => {
                const e = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!active && !e.defaultPrevented) navigation.navigate(route.name);
              }}
              className="flex-1 items-center gap-0.5 py-1 active:scale-[0.96]"
            >
              <View
                className="h-9 w-12 items-center justify-center rounded-2xl"
                style={{ backgroundColor: active ? "rgba(194,65,12,0.1)" : "transparent" }}
              >
                <Ico size={22} weight={active ? "fill" : "regular"} color={active ? colors.brand : colors.muted} />
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                className="px-0.5 text-[10px] font-semibold"
                style={{ color: active ? colors.brand : colors.muted }}
              >
                {labels[name]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
