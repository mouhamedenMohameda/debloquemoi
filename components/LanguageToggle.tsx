import { Translate } from "phosphor-react-native";
import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { useTranslation } from "@/lib/i18n";
import { colors, shadowSoft } from "@/lib/theme";

/** Bascule FR / عربي (LanguageSwitcher du site). */
export function LanguageToggle() {
  const { locale, setLocale } = useTranslation();
  return (
    <Pressable
      onPress={() => void setLocale(locale === "fr" ? "ar" : "fr")}
      accessibilityLabel={locale === "fr" ? "العربية" : "Français"}
      className="h-9 flex-row items-center gap-1 rounded-full border border-line bg-white/90 px-2.5 active:scale-[0.96]"
      style={shadowSoft}
    >
      <Translate size={17} weight="bold" color={colors.brand} />
      <Text className="text-[12px] font-bold text-ink">{locale === "fr" ? "ع" : "FR"}</Text>
    </Pressable>
  );
}
