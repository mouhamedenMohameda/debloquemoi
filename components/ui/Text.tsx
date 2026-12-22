import { Text as RNText, TextInput as RNTextInput, type TextInputInstance, type TextInputProps, type TextProps } from "react-native";
import { forwardRef } from "react";

import { familyFor } from "@/lib/fonts";

/**
 * Texte en Thmanyah : la graisse (`font-bold`, `font-black`…) choisit le
 * fichier de police, comme le fait le navigateur sur le site.
 */
export function Text({ className = "", style, ...props }: TextProps & { className?: string }) {
  return (
    <RNText
      className={className}
      style={[{ fontFamily: familyFor(className), fontWeight: "normal" }, style]}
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
        style={[{ fontFamily: familyFor(className), fontWeight: "normal" }, style]}
        {...props}
      />
    );
  },
);
