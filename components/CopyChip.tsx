import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Linking, Pressable } from "react-native";

import { Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";

/** CopyButton du site : pastille « 📋 Copier » → « ✅ Copié ! ». */
export function CopyChip({ text, label }: { text: string; label?: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  return (
    <Pressable
      onPress={async () => {
        await Clipboard.setStringAsync(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex-row items-center gap-1 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 active:scale-[0.97]"
    >
      <Text className="text-xs font-semibold text-slate-700">{copied ? `✅ ${t.common.copied}` : `📋 ${label || t.common.copy}`}</Text>
    </Pressable>
  );
}

/** ShareWhatsAppButton du site. */
export function ShareWhatsAppChip({ text, label }: { text: string; label?: string }) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={() => void Linking.openURL(`https://wa.me/?text=${encodeURIComponent(text)}`)}
      className="flex-row items-center gap-1 self-start rounded-full bg-emerald-600 px-3 py-1.5 active:scale-[0.97]"
    >
      <Text className="text-xs font-semibold text-white">💬 {label || t.referrals.whatsappShareBtn}</Text>
    </Pressable>
  );
}
