"use client";

import { Component, useMemo, type ReactNode } from "react";
import { useLocaleOptional } from "@/components/LanguageProvider";
import ReactMarkdown from "react-markdown";
import "katex/dist/katex.min.css";
import { sanitizeLatex } from "@/lib/latex-sanitize";
import { MATH_REMARK_PLUGINS, mathClassName, mathComponents, mathRehypePlugins } from "@/components/math-markdown";

/**
 * Rendu Markdown + LaTeX avec stratégie de fallback à plusieurs couches :
 *
 *   1. **Sanitization du texte** (sanitizeLatex) — normalise les délimiteurs
 *      LaTeX, corrige les typos courants, enveloppe les commandes brutes.
 *
 *   2. **KaTeX permissif** — strict:false + throwOnError:false → quand une
 *      expression est cassée, KaTeX l'affiche en rouge plutôt que de planter.
 *
 *   3. **Macros KaTeX** — raccourcis pédagogiques courants (\R, \N, \implies…)
 *      pris en charge nativement.
 *
 *   4. **Mise en page « copie »** (prop `copie`) — pour les énoncés et
 *      corrigés : police des formules pour le texte, texte justifié,
 *      numéros de question en marge (voir rehype-copie et .copie dans
 *      globals.css), pour que la page ressemble à un document compilé.
 *
 *   5. **ErrorBoundary** — si malgré tout react-markdown crash (rarissime),
 *      on affiche le texte brut dans un `<pre>` pour ne JAMAIS perdre l'info.
 */
export function MathText({ text, copie = false }: { text: string; copie?: boolean }) {
  const normalized = useMemo(() => sanitizeLatex(text), [text]);
  const ar = useLocaleOptional() === "ar";
  const plugins = useMemo(() => mathRehypePlugins(copie), [copie]);
  const components = useMemo(() => mathComponents(ar), [ar]);

  return (
    <MathErrorBoundary fallback={text}>
      <div className={mathClassName(copie)}>
        <ReactMarkdown
          remarkPlugins={MATH_REMARK_PLUGINS}
          rehypePlugins={plugins}
          components={components}
        >
          {normalized}
        </ReactMarkdown>
      </div>
    </MathErrorBoundary>
  );
}

// ─── ErrorBoundary : dernier filet de sécurité ────────────────────────────
// Si KaTeX ou react-markdown crash, on affiche le texte brut + un message.
// L'élève ne perd JAMAIS l'information générée.

type EBState = { hasError: boolean };

class MathErrorBoundary extends Component<
  { children: ReactNode; fallback: string },
  EBState
> {
  state: EBState = { hasError: false };

  static getDerivedStateFromError(): EBState {
    return { hasError: true };
  }

  componentDidCatch(err: Error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("MathText render error:", err);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800">
            ⚠️ Rendu LaTeX échoué — affichage brut
          </div>
          <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-800">
            {this.props.fallback}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
