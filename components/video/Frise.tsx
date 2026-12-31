/**
 * Frise du lecteur : un segment par étape, de longueur proportionnelle à sa
 * durée. Un toucher sur un segment va à ce moment de l'étape.
 */
import { useRef } from "react";
import { I18nManager, Pressable, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";

import { frise, remplissage, toucherSegment } from "@/lib/videoUi";

export function Frise({
  durees,
  etape,
  t,
  onAller,
  grande = false,
}: {
  durees: number[];
  etape: number;
  t: number;
  onAller: (etape: number, t: number) => void;
  grande?: boolean;
}) {
  const parts = frise(durees);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: durees.length > 24 ? 2 : 3, height: grande ? 28 : 22 }}>
      {parts.map((p, k) => (
        <Segment
          key={k}
          part={p.part}
          plein={remplissage(durees, k, etape, t)}
          actif={k === etape}
          grande={grande}
          onToucher={(x, w) => {
            const cible = toucherSegment(durees, k, I18nManager.isRTL ? w - x : x, w);
            onAller(cible.etape, cible.t);
          }}
        />
      ))}
    </View>
  );
}

function Segment({ part, plein, actif, grande, onToucher }: { part: number; plein: number; actif: boolean; grande: boolean; onToucher: (x: number, w: number) => void }) {
  const largeur = useRef(0);
  const h = actif ? (grande ? 6 : 5) : grande ? 4 : 3;
  return (
    <Pressable
      onLayout={(e: LayoutChangeEvent) => (largeur.current = e.nativeEvent.layout.width)}
      onPress={(e: GestureResponderEvent) => onToucher(e.nativeEvent.locationX, largeur.current)}
      hitSlop={{ top: 10, bottom: 10 }}
      style={{ flexGrow: part, flexBasis: 0, minWidth: 4, height: "100%", justifyContent: "center" }}
    >
      <View style={{ height: h, borderRadius: h / 2, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.28)" }}>
        <View style={{ height: "100%", width: `${Math.round(plein * 1000) / 10}%`, backgroundColor: "#fb923c", borderRadius: h / 2 }} />
      </View>
    </Pressable>
  );
}
