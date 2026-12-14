import { LinearGradient } from "expo-linear-gradient";
import { Eye, EyeSlash, type IconProps } from "phosphor-react-native";
import { useState, type ComponentType, type ReactNode } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { colors, gradBrand, gradButton, shadowBrand, shadowSoft } from "@/lib/theme";
import { Text, TextInput } from "./Text";

export { Text, TextInput } from "./Text";
export { Backdrop } from "./Backdrop";

export type PhosphorIcon = ComponentType<IconProps>;

/** Fond dégradé de marque (.bg-brand-grad). */
export function BrandGradient({
  style,
  children,
  button,
}: {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Variante des boutons (.btn-brand). */
  button?: boolean;
}) {
  const g = button ? gradButton : gradBrand;
  return (
    <LinearGradient
      colors={g.colors as unknown as [string, string, ...string[]]}
      locations={g.locations as unknown as [number, number, ...number[]]}
      start={g.start}
      end={g.end}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}

/** Carte vitrée (.surface). */
export function Surface({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      className={`rounded-[28px] border border-line bg-white/90 ${className}`}
      style={[shadowSoft, style]}
    >
      {children}
    </View>
  );
}

/** Tuile d'icône en dégradé (logo, icône héro). */
export function BrandTile({ size = 36, radius, children }: { size?: number; radius?: number; children: ReactNode }) {
  return (
    <View style={[shadowBrand, { borderRadius: radius ?? size * 0.4 }]}>
      <BrandGradient
        style={{
          width: size,
          height: size,
          borderRadius: radius ?? size * 0.4,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </BrandGradient>
    </View>
  );
}

/** Bouton principal (.btn-brand). */
export function BrandButton({
  label,
  onPress,
  disabled,
  loading,
  icon,
  iconRight,
  className = "",
}: {
  label: string;
  onPress?: PressableProps["onPress"];
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
}) {
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      className={`active:scale-[0.97] ${className}`}
      style={[shadowBrand, { borderRadius: 18, opacity: off && !loading ? 0.55 : 1 }]}
    >
      <BrandGradient
        button
        style={{
          borderRadius: 18,
          paddingVertical: 14,
          paddingHorizontal: 20,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            {icon}
            <Text className="text-[15px] font-bold text-white">{label}</Text>
            {iconRight}
          </>
        )}
      </BrandGradient>
    </Pressable>
  );
}

/** Bouton secondaire (.btn-soft). */
export function SoftButton({
  label,
  onPress,
  disabled,
  icon,
  className = "",
  textClassName = "",
}: {
  label: string;
  onPress?: PressableProps["onPress"];
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`flex-row items-center justify-center gap-2 rounded-[18px] border border-line bg-white px-4 py-3 active:scale-[0.97] ${disabled ? "opacity-50" : ""} ${className}`}
      style={shadowSoft}
    >
      {icon}
      <Text className={`text-[14px] font-semibold text-ink ${textClassName}`}>{label}</Text>
    </Pressable>
  );
}

/** Champ avec icône (.field + IconField du site). */
export function IconField({
  icon: Ico,
  label,
  hint,
  secure,
  ...input
}: TextInputProps & { icon: PhosphorIcon; label: string; hint?: string; secure?: boolean }) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  return (
    <View>
      <View
        className="flex-row items-center rounded-[18px] px-4"
        style={{
          backgroundColor: focused ? "#fff" : colors.field,
          borderWidth: 1.5,
          borderColor: focused ? "rgba(91,77,255,0.55)" : "transparent",
        }}
      >
        <Ico size={20} weight="duotone" color={focused ? colors.brand : colors.fieldIcon} />
        <TextInput
          {...input}
          accessibilityLabel={label}
          placeholder={input.placeholder ?? label}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={secure && !show}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          className="flex-1 py-3.5 ps-3 text-[15px] text-ink"
          style={{ outlineStyle: "none" } as object}
        />
        {secure && (
          <Pressable hitSlop={8} onPress={() => setShow((v) => !v)} accessibilityLabel={show ? "Masquer" : "Afficher"}>
            {show ? <EyeSlash size={19} color={colors.muted} /> : <Eye size={19} color={colors.muted} />}
          </Pressable>
        )}
      </View>
      {hint && focused ? <Text className="px-1 pt-1.5 text-[12px] text-muted">{hint}</Text> : null}
    </View>
  );
}

/** Message d'erreur (FormError du site). */
export function FormError({ message }: { message: string }) {
  return (
    <View className="flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(255,107,139,0.1)" }}>
      <View className="mt-1.5 h-2 w-2 rounded-full bg-rose" />
      <Text className="flex-1 text-sm font-medium" style={{ color: "#be123c" }}>{message}</Text>
    </View>
  );
}

/** Pastille (.pill). */
export function Pill({ children, className = "", style }: { children: ReactNode; className?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View className={`flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 ${className}`} style={style}>
      {children}
    </View>
  );
}

/** Fenêtre de confirmation (modale du site : déconnexion…). */
export function ConfirmModal({
  visible,
  icon,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  icon: ReactNode;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable onPress={onCancel} className="flex-1 items-center justify-center p-4" style={{ backgroundColor: "rgba(15,23,42,0.4)" }}>
        <Pressable onPress={() => {}} className="w-full max-w-sm items-center rounded-[32px] border border-line bg-white p-7">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(255,107,139,0.1)" }}>
            {icon}
          </View>
          <Text className="text-lg font-bold text-ink">{title}</Text>
          <Text className="mt-2 text-center text-xs leading-5 text-slate-500">{message}</Text>
          <View className="mt-6 w-full flex-row gap-3">
            <SoftButton label={cancelLabel} onPress={onCancel} className="flex-1" />
            <Pressable
              onPress={onConfirm}
              className="flex-1 items-center justify-center rounded-[18px] bg-rose px-4 py-3 active:scale-[0.97]"
            >
              <Text className="text-sm font-bold text-white">{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
