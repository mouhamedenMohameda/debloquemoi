/**
 * Réglages communs du rendu Markdown + LaTeX : plugins remark/rehype et
 * composants HTML. Partagés par MathText (navigateur) et MathTextStatic
 * (rendu sur le serveur, sans JavaScript chez l'élève).
 *
 * Pas de « use client » : importable par un composant serveur.
 */
import type { Components, Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
// Extension mhchem : ajoute le support de \ce{...} (équations chimiques),
// \pu{...} (unités physiques), etc. Sans ça KaTeX ne connaît pas ces commandes.
import "katex/dist/contrib/mhchem.js";
import { KATEX_MACROS } from "@/lib/latex-sanitize";
import rehypeCopie from "@/lib/rehype-copie";
import rehypeTables from "@/lib/rehype-tables";

type PluggableList = NonNullable<Options["rehypePlugins"]>;

export const MATH_REMARK_PLUGINS: PluggableList = [remarkGfm, remarkMath];

export function mathRehypePlugins(copie: boolean): PluggableList {
  return [
    ...(copie ? [rehypeCopie] : []),
    // QCM en tableau : cartes empilées sur téléphone (voir globals.css).
    rehypeTables,
    [
      rehypeKatex,
      {
        strict: false,
        throwOnError: false,
        errorColor: "#dc2626",
        macros: KATEX_MACROS,
        // Trust mode pour autoriser plus de constructions
        trust: true,
      },
    ],
  ];
}

export function mathClassName(copie: boolean): string {
  return copie ? "prose-math copie text-slate-900" : "prose-math text-[15px] leading-relaxed text-slate-800";
}

/** `ar` : légende arabe des figures quand l'interface est en arabe. */
export function mathComponents(ar: boolean): Components {
  return {
    h1: ({ children }) => (
      <h1 className="mb-3 mt-2 text-xl font-bold text-slate-900">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mb-2 mt-4 text-lg font-bold text-slate-900">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mb-2 mt-3 text-base font-semibold text-slate-900">
        {children}
      </h3>
    ),
    // className : posée par rehypeCopie (numéros de question).
    p: ({ className, children }) => (
      <p className={className ? `my-2.5 ${className}` : "my-2.5"}>{children}</p>
    ),
    strong: ({ className, children }) => (
      <strong className={className ? `font-semibold text-slate-900 ${className}` : "font-semibold text-slate-900"}>
        {children}
      </strong>
    ),
    em: ({ children }) => (
      <em className="italic text-slate-700">{children}</em>
    ),
    ul: ({ children }) => (
      <ul className="my-2 ml-5 list-disc space-y-1.5">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="my-2 ml-5 list-decimal space-y-2">{children}</ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-3 border-l-4 border-indigo-300 bg-indigo-50/50 px-4 py-2 italic text-slate-700">
        {children}
      </blockquote>
    ),
    code: ({ className, children }) => {
      const inline = !className;
      if (inline) {
        return (
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800">
            {children}
          </code>
        );
      }
      return (
        <code className="block overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-[13px] text-slate-100">
          {children}
        </code>
      );
    },
    hr: () => <hr className="my-4 border-slate-200" />,
    // Sujet en PDF (badge « tombée au bac ») ou autre site : nouvel
    // onglet, pour ne pas quitter la correction. « voir le rappel » : même onglet.
    a: ({ href, children }) => {
      const url = typeof href === "string" ? href : "";
      const away = /^https?:\/\//i.test(url) || /^\/api\/bac\/[^?#]*\.pdf(?:[?#]|$)/i.test(url);
      return (
        <a
          href={url}
          className="font-medium text-indigo-700 underline underline-offset-2"
          {...(away ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
    // Figures : uniquement nos propres images (static/, /api/figures/ ou /api/plot?…).
    // Markdown : ![légende FR](/api/figures/x.png "légende AR|texte alternatif")
    img: ({ src, alt, title }) => {
      const url = typeof src === "string" ? src : "";
      if (!url.startsWith("/static/") && !url.startsWith("/api/figures/") && !url.startsWith("/api/plot?")) return null;
      const [legAr = "", altText = ""] = (title ?? "").split("|");
      const caption = (ar && legAr.trim()) || alt || "";
      return (
        <span className="my-3 block text-center">
          <a href={url} target="_blank" rel="noopener" title={ar ? "تكبير" : "Agrandir"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={altText.trim() || caption}
              loading="lazy"
              decoding="async"
              className="mx-auto block h-auto max-h-[70vh] max-w-full cursor-zoom-in rounded-lg border border-slate-200 bg-white"
            />
          </a>
          {caption && caption !== "Figure" && (
            <span className="mt-1 block text-xs italic text-slate-500">{caption}</span>
          )}
        </span>
      );
    },
    table: ({ children, className }) => (
      <div className="my-3 overflow-x-auto">
        <table className={`min-w-full border-collapse text-sm ${className ?? ""}`}>
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border-b border-slate-300 bg-slate-50 px-3 py-2 text-left font-semibold">
        {children}
      </th>
    ),
    td: ({ children, node: _node, className: _cls, ...rest }) => (
      // garde data-label (intitulé de colonne des tableaux en cartes)
      <td {...rest} className="border-b border-slate-100 px-3 py-2">{children}</td>
    ),
  };
}
