import { I18nManager, StyleSheet, Text as RNText, TextInput as RNTextInput, type TextInputInstance, type TextInputProps, type TextProps } from "react-native";
import { forwardRef } from "react";

import { familyFor } from "@/lib/fonts";

/**
 * Alignement par défaut dans l'appli en français : à gauche.
 *
 * Sans lui, iOS aligne le texte selon la langue du téléphone et non selon
 * celle de l'appli : sur un iPhone réglé en arabe, l'appli en français avait
 * ses titres et ses paragraphes collés à droite. Un texte simple qui commence
 * par de l'arabe (un exercice tapé en arabe) reste à droite.
 *
 * L'appli en arabe (mise en page RTL) garde l'alignement natif, qui était juste.
 */
const ALIGN_CLASS = /(^|\s)text-(left|right|center|justify|start|end)(\s|$)/;
const FIRST_STRONG = /[A-Za-z\u00C0-\u024F\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const RTL_CHAR = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

function plainText(children: unknown): string | null {
  if (typeof children === "string") return children;
  if (Array.isArray(children) && children.every((c) => typeof c === "string" || typeof c === "number")) return children.join("");
  return null;
}

/** Exporté pour les tests. */
export function defaultAlign(className: string, style: TextProps["style"], children: unknown, rtlLayout = I18nManager.isRTL) {
  if (rtlLayout) return null;
  if (ALIGN_CLASS.test(className)) return null;
  if (StyleSheet.flatten(style)?.textAlign) return null;
  const first = plainText(children)?.match(FIRST_STRONG)?.[0];
  return { textAlign: first && RTL_CHAR.test(first) ? ("right" as const) : ("left" as const) };
}

/**
 * Texte en Thmanyah : la graisse (`font-bold`, `font-black`…) choisit le
 * fichier de police, comme le fait le navigateur sur le site.
 */
export function Text({ className = "", style, ...props }: TextProps & { className?: string }) {
  return (
    <RNText
      className={className}
      style={[{ fontFamily: familyFor(className), fontWeight: "normal" }, defaultAlign(className, style, props.children), style]}
      {...props}
    />
  );
}

export const TextInput = forwardRef<TextInputInstance, TextInputProps & { className?: string }>(
  function TextInput({ className = "", style, ...props }, ref) {
    return (
      <RNTextInput
        ref={ref}
        className={className}
        style={[{ fontFamily: familyFor(className), fontWeight: "normal" }, defaultAlign(className, style, props.value), style]}
        {...props}
      />
    );
  },
);
