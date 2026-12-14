import { WhatsappLogo } from "phosphor-react-native";
import { Pressable } from "react-native";

import { Text } from "./Text";

/** Bouton vert WhatsApp (btn-brand !bg-[#25D366] du site). */
export function WhatsAppButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-center gap-2 rounded-[18px] px-5 py-3.5 active:scale-[0.97]"
      style={{
        backgroundColor: "#25D366",
        shadowColor: "#25D366",
        shadowOpacity: 0.5,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: 6,
      }}
    >
      <WhatsappLogo size={20} weight="fill" color="#fff" />
      <Text className="text-[15px] font-bold text-white">{label}</Text>
    </Pressable>
  );
}
