/**
 * Choix de l'année sur une seule ligne qui défile de côté, au lieu d'une grille
 * de 25 pastilles : l'écran reste court et ce qui s'ouvre apparaît juste dessous.
 */
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";

import { Text } from "@/components/ui";
import { colors } from "@/lib/theme";

export function YearStrip({
  years,
  selected,
  onPick,
}: {
  years: number[];
  selected: number | null;
  onPick: (year: number) => void;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const xs = useRef<Record<number, number>>({});

  // Garde l'année choisie visible (ex. après un changement de matière).
  useEffect(() => {
    if (selected === null) return;
    const x = xs.current[selected];
    if (typeof x === "number") ref.current?.scrollTo({ x: Math.max(0, x - 16), animated: true });
  }, [selected]);

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-4 mt-4"
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
    >
      {years.map((y) => {
        const on = y === selected;
        return (
          <View key={y} onLayout={(e) => (xs.current[y] = e.nativeEvent.layout.x)}>
            <Pressable
              onPress={() => onPick(y)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              className="rounded-full px-3.5 py-2 active:scale-[0.96]"
              style={{ backgroundColor: on ? colors.ink : colors.field }}
            >
              <Text className="text-[14px] font-semibold" style={{ color: on ? "#fff" : colors.ink }}>
                {y}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}
