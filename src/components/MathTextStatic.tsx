/**
 * MathText rendu sur le serveur : même Markdown + LaTeX que MathText, mais le
 * HTML (formules KaTeX comprises) part tout prêt dans la page. L'élève ne
 * télécharge ni KaTeX ni react-markdown (environ 210 Ko compressés), et
 * Google lit les formules. Pour les pages publiques à contenu fixe (annales,
 * fiches de rappel) ; dans un composant client, garder MathText.
 *
 * Pas de « use client » : composant serveur. `ar` remplace le contexte de
 * langue, qu'un composant serveur ne peut pas lire.
 */
import Markdown from "react-markdown";
import "katex/dist/katex.min.css";
import { sanitizeLatex } from "@/lib/latex-sanitize";
import { MATH_REMARK_PLUGINS, mathClassName, mathComponents, mathRehypePlugins } from "@/components/math-markdown";

export function MathTextStatic({ text, copie = false, ar = false }: { text: string; copie?: boolean; ar?: boolean }) {
  let body;
  try {
    // Markdown est synchrone et sans hook : l'appeler ici fait remonter une
    // erreur de rendu dans ce try, à la place de l'ErrorBoundary de MathText.
    body = Markdown({
      children: sanitizeLatex(text),
      remarkPlugins: MATH_REMARK_PLUGINS,
      rehypePlugins: mathRehypePlugins(copie),
      components: mathComponents(ar),
    });
  } catch {
    return (
      <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-800">{text}</pre>
    );
  }
  return <div className={mathClassName(copie)}>{body}</div>;
}
