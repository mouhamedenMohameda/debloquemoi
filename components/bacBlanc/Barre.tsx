import { View } from "react-native";

import { MathMarkdown } from "@/components/MathMarkdown";
import type { Niveau } from "@/lib/bacBlanc";
import { colors } from "@/lib/theme";

/** Les 5 niveaux d'un chapitre : validés en vert, le niveau en cours en orange. */
export function Barre({ niveau, valide }: { niveau: Niveau; valide: boolean }) {
  return (
    <View className="mt-2 flex-row gap-1" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[1, 2, 3, 4, 5].map((n) => (
        <View
          key={n}
          className="h-2 flex-1 rounded-full"
          style={{
            backgroundColor: valide || n < niveau ? "#10b981" : n === niveau ? colors.brand : "rgba(27,27,31,0.1)",
          }}
        />
      ))}
    </View>
  );
}

/**
 * Texte avec formules. Le WebView ne prend pas les touchers : posé dans un
 * Pressable, c'est le Pressable qui les reçoit.
 */
export function Maths({ texte }: { texte: string }) {
  return (
    <View pointerEvents="none">
      <MathMarkdown markdown={texte} />
    </View>
  );
}
