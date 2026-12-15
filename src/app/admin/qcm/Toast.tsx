"use client";

/**
 * Un seul message de confirmation en bas de l'écran (« Question marquée
 * relue. »), qui disparaît tout seul : les formulaires de l'admin n'empilent
 * plus de bandeaux verts sous chaque ligne. Les erreurs, elles, restent
 * affichées à côté du formulaire concerné.
 */
import { useEffect, useState } from "react";

type Message = { texte: string; ton: "ok" | "erreur"; n: number };

let compteur = 0;
const abonnes = new Set<(m: Message | null) => void>();

export function montrerToast(texte: string, ton: "ok" | "erreur" = "ok") {
  const m = { texte, ton, n: ++compteur };
  for (const f of abonnes) f(m);
}

/** Messages après une redirection (?fait=…), posés par les actions d'enregistrement. */
const APRES_REDIRECTION: Record<string, string> = {
  question: "Question enregistrée.",
  "nouvelle-question": "Question ajoutée.",
  exercice: "Exercice enregistré.",
  "nouvel-exercice": "Exercice ajouté.",
};

export function ZoneToast() {
  const [m, setM] = useState<Message | null>(null);

  useEffect(() => {
    abonnes.add(setM);
    // Message laissé par une redirection : on l'affiche, puis on le retire de l'adresse.
    const url = new URL(window.location.href);
    const fait = url.searchParams.get("fait");
    if (fait && APRES_REDIRECTION[fait]) {
      montrerToast(APRES_REDIRECTION[fait]);
      url.searchParams.delete("fait");
      window.history.replaceState(window.history.state, "", url.toString());
    }
    return () => {
      abonnes.delete(setM);
    };
  }, []);

  useEffect(() => {
    if (!m) return;
    const t = setTimeout(() => setM((x) => (x?.n === m.n ? null : x)), m.ton === "erreur" ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [m]);

  if (!m) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-6" aria-live="polite">
      <p
        className={`pointer-events-auto max-w-md rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg ${
          m.ton === "ok" ? "bg-slate-900" : "bg-rose-700"
        }`}
      >
        {m.texte}
      </p>
    </div>
  );
}
