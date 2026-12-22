/**
 * Boutons « Sujet (PDF) » et « Corrigé (PDF) » d'une épreuve du bac, à la place
 * de l'énoncé retapé en KaTeX. S'ouvrent dans le lecteur de l'appli (app/pdf.tsx).
 * La mention « non officiel » / « ressaisi » et la source (maurimath.net) sont
 * indiquées sur le bouton.
 */
import { FilePdf, SealCheck } from "phosphor-react-native";
import { Pressable } from "react-native";

import { Text } from "@/components/ui";
import { noteLabel } from "@/lib/annalesPc";
import { pdfLinkUrl, type PdfLink } from "@/lib/annaleSujets";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import { openPdf } from "@/lib/openPdf";
import { colors } from "@/lib/theme";

function Pill({ l, label, tone, title }: { l: PdfLink; label: string; tone: "sujet" | "corrige"; title: string }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const url = pdfLinkUrl(API_URL, l.url);
  if (!url) return null;
  const green = tone === "corrige";
  const fg = green ? "#166534" : colors.ink;
  const note = noteLabel(l.note, ar);
  const extra = [note, l.source !== "BacUp" ? l.source : null].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => openPdf({ url, title, source: l.source })}
      accessibilityRole="button"
      accessibilityLabel={extra ? `${label}, ${extra}` : label}
      className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
      style={{ backgroundColor: green ? "rgba(21,127,59,0.15)" : colors.field }}
    >
      {green ? <SealCheck size={15} weight="fill" color={fg} /> : <FilePdf size={15} weight="bold" color={fg} />}
      <Text className="text-[13px] font-semibold" style={{ color: fg }}>
        {label}
      </Text>
      {extra ? (
        <Text className="text-[11px]" style={{ color: fg, opacity: 0.65 }}>
          {extra}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** `title` : titre du lecteur PDF (« Bac D 2019 SN · Sujet »). */
export function AnnalePdfLinks({
  sujets = [],
  corriges = [],
  title,
}: {
  sujets?: PdfLink[];
  corriges?: PdfLink[];
  title: string;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const n = (count: number, i: number) => (count > 1 ? ` ${i + 1}` : "");
  return (
    <>
      {sujets.map((l, i) => {
        const label = (ar ? "الموضوع PDF" : "Sujet (PDF)") + n(sujets.length, i);
        return <Pill key={l.url} l={l} tone="sujet" label={label} title={`${title} · ${label}`} />;
      })}
      {corriges.map((l, i) => {
        const label = (ar ? "التصحيح PDF" : "Corrigé (PDF)") + n(corriges.length, i);
        return <Pill key={l.url} l={l} tone="corrige" label={label} title={`${title} · ${label}`} />;
      })}
    </>
  );
}
