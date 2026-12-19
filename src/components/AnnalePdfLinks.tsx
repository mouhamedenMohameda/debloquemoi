"use client";

/**
 * Boutons « Sujet (PDF) » et « Corrigé (PDF) » d'une épreuve du bac, à la place
 * de l'énoncé retapé en KaTeX (lib/annales-sujets.ts). La source est indiquée
 * quand le PDF vient d'un autre site (maurimath.net), et la mention
 * « non officiel » / « ressaisi » quand le nom du fichier la porte.
 */
import { FilePdf, SealCheck } from "@phosphor-icons/react";

import { noteLabel, type PdfLink } from "@/lib/annales-pdf";
import { useTranslation } from "@/components/LanguageProvider";

function Pill({ l, label, tone }: { l: PdfLink; label: string; tone: "sujet" | "corrige" }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const note = noteLabel(l.note, ar);
  return (
    <a
      href={l.url}
      target="_blank"
      rel={l.source === "BacUp" ? "noopener" : "noopener noreferrer"}
      className={`pill press cursor-pointer ${tone === "sujet" ? "bg-[#f6eee3] text-ink" : "bg-brand-2/15 text-green-800"}`}
    >
      {tone === "sujet" ? <FilePdf size={15} weight="bold" /> : <SealCheck size={15} weight="fill" />}
      {label}
      {note && <span className="text-[11px] font-normal opacity-70">· {note}</span>}
      {l.source !== "BacUp" && <span className="text-[11px] font-normal opacity-60">· {l.source}</span>}
    </a>
  );
}

export function AnnalePdfLinks({
  sujets = [],
  corriges = [],
}: {
  sujets?: PdfLink[];
  corriges?: PdfLink[];
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const n = (count: number, i: number) => (count > 1 ? ` ${i + 1}` : "");
  return (
    <>
      {sujets.map((l, i) => (
        <Pill key={l.url} l={l} tone="sujet" label={(ar ? "الموضوع PDF" : "Sujet (PDF)") + n(sujets.length, i)} />
      ))}
      {corriges.map((l, i) => (
        <Pill key={l.url} l={l} tone="corrige" label={(ar ? "التصحيح PDF" : "Corrigé (PDF)") + n(corriges.length, i)} />
      ))}
    </>
  );
}
