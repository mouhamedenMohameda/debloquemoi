import { Link, type Href } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Backdrop, BrandTile, Surface, Text } from "@/components/ui";
import { LanguageToggle } from "@/components/LanguageToggle";

/** Cadre des écrans d'authentification (AuthShell du site). */
export function AuthShell({
  icon,
  title,
  subtitle,
  children,
  footer,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: { text?: string; href: Href; label: string };
}) {
  return (
    <View className="flex-1">
      <Backdrop variant="auth" />
      <SafeAreaView className="flex-1">
        <View className="flex-row justify-end px-4 pt-2">
          <LanguageToggle />
        </View>
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            contentContainerClassName="flex-grow justify-center px-4 py-8"
            keyboardShouldPersistTaps="handled"
          >
            <View className="w-full max-w-[400px] self-center">
              <View className="mb-7 items-center">
                <BrandTile size={64} radius={22}>
                  {icon}
                </BrandTile>
                <Text className="mt-5 text-center text-[28px] font-extrabold leading-tight text-ink">{title}</Text>
                {subtitle ? <Text className="mt-1.5 text-center text-[15px] text-muted">{subtitle}</Text> : null}
              </View>
              <Surface className="p-5">{children}</Surface>
              {footer ? (
                <View className="mt-6 flex-row flex-wrap items-center justify-center gap-1">
                  {footer.text ? <Text className="text-sm text-muted">{footer.text}</Text> : null}
                  <Link href={footer.href} replace>
                    <Text className="text-sm font-bold text-brand">{footer.label}</Text>
                  </Link>
                </View>
              ) : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
