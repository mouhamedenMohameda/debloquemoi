"use client";

/**
 * MathText chargé seulement au moment d'afficher une formule : KaTeX et
 * react-markdown (environ 210 Ko compressés) ne ralentissent plus l'ouverture
 * des pages où le texte n'arrive qu'après une action de l'élève (recherche,
 * photo, ouverture d'un chapitre). En attendant, des lignes grises.
 */
import dynamic from "next/dynamic";

export function MathSkeleton({ lines = 3 }: { lines?: number }) {
  const widths = ["w-11/12", "w-9/12", "w-10/12", "w-8/12"];
  return (
    <div className="space-y-2" aria-busy="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className={`h-3 ${widths[i % widths.length]} animate-pulse rounded bg-slate-100`} />
      ))}
    </div>
  );
}

export const MathTextLazy = dynamic(() => import("@/components/MathText").then((m) => m.MathText), {
  ssr: false,
  loading: () => <MathSkeleton />,
});

/** Télécharge MathText en avance (ex. pendant que l'IA répond). */
export function preloadMathText(): void {
  void import("@/components/MathText");
}
