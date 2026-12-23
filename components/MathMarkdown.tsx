import { useMemo, useState } from "react";
import { Linking, View } from "react-native";
import { WebView } from "react-native-webview";
import { router } from "expo-router";
import { sanitizeLatex, KATEX_MACROS } from "@/lib/latex-sanitize";
import { protectMath, MATH_TOKEN_PREFIX, MATH_TOKEN_SUFFIX } from "@/lib/mathSegments";
import { API_URL } from "@/lib/config";
import { estLienExterne, idRappel } from "@/lib/externalLink";

/**
 * Rend un Markdown contenant du LaTeX ($...$ et $$...$$) dans un WebView avec
 * KaTeX (CDN). Hauteur ajustée dynamiquement via postMessage depuis la page.
 *
 * Pipeline (aligné sur le web, cf. components/MathText.tsx) :
 *   1. `sanitizeLatex` (RN/Hermes) : normalise les délimiteurs, équilibre les
 *      accolades, corrige mhchem, enveloppe le LaTeX brut, etc.
 *   2. `protectMath` (RN) : chaque formule est remplacée par un repère neutre
 *      et mise de côté. Sans ça, `marked` retirait les barres obliques des
 *      formules (`\!`, `\;`, `\{`, `\\`…) : « arctan!( », « 0,; y ».
 *   3. `marked` (WebView) : Markdown → HTML, sans aucune formule dedans.
 *   4. KaTeX (WebView) avec `KATEX_MACROS` + extension `mhchem` (\ce, \pu) :
 *      chaque repère est remplacé par sa formule rendue.
 *
 * Pourquoi WebView : KaTeX est la référence pour le rendu LaTeX et n'a pas
 * d'équivalent natif RN aussi propre.
 *
 * Utilisé pour les indices ET l'aperçu de l'énoncé extrait par OCR.
 */
export function MathMarkdown({ markdown }: { markdown: string }) {
  const [height, setHeight] = useState(80);
  // Tant que KaTeX n'a pas dessiné la page (première hauteur reçue) : des
  // lignes grises plutôt qu'un cadre vide.
  const [ready, setReady] = useState(false);

  // Sanitization côté RN : le résultat (déjà normalisé) est injecté dans la page.
  const html = useMemo(() => buildHtml(sanitizeLatex(markdown ?? "")), [markdown]);

  return (
    <View style={{ height, width: "100%" }}>
      <WebView
        // baseUrl : les figures des énoncés (/static/figures/…) sont servies par l'app web.
        source={{ html, baseUrl: API_URL }}
        originWhitelist={["*"]}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        javaScriptEnabled
        domStorageEnabled
        style={{ backgroundColor: "transparent" }}
        // « voir le rappel » : la fiche s'ouvre dans l'appli. Tout autre lien
        // tapé dans la correction : navigateur, pas le petit cadre.
        onShouldStartLoadWithRequest={(req) => {
          if (!estLienExterne(req.url, API_URL)) return true;
          const rappel = idRappel(req.url, API_URL);
          if (rappel) {
            router.push({ pathname: "/rappel/[id]", params: { id: rappel } });
            return false;
          }
          void Linking.openURL(req.url);
          return false;
        }}
        onMessage={(e) => {
          const n = Number(e.nativeEvent.data);
          if (!Number.isNaN(n) && n > 0) {
            setHeight(Math.ceil(n) + 4);
            setReady(true);
          }
        }}
      />
      {ready ? null : <MathSkeleton />}
    </View>
  );
}

function MathSkeleton() {
  return (
    <View
      pointerEvents="none"
      accessibilityLabel="Chargement"
      style={{ position: "absolute", top: 8, left: 0, right: 0, gap: 8 }}
    >
      {["92%", "75%", "84%"].map((w) => (
        <View key={w} style={{ width: w as `${number}%`, height: 12, borderRadius: 6, backgroundColor: "rgba(15,23,42,0.06)" }} />
      ))}
    </View>
  );
}

function escapeForTemplate(s: string): string {
  // On injecte dans une balise <script type="text/markdown"> : on échappe juste
  // les </script> pour ne pas fermer la balise prématurément.
  return s.replace(/<\/script/gi, "<\\/script");
}

// Macros KaTeX sérialisées une seule fois (objet constant).
const MACROS_JSON = JSON.stringify(KATEX_MACROS);

// JSON injecté dans <script type="application/json"> : `<` échappé pour
// qu'aucune formule ne puisse fermer la balise.
function jsonForScript(v: unknown): string {
  return JSON.stringify(v).replace(/</g, "\\u003c");
}

function buildHtml(markdown: string): string {
  const { text, maths } = protectMath(markdown);
  const safe = escapeForTemplate(text);
  const mathsJson = jsonForScript(maths);
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
<style>
  :root { color-scheme: light; }
  html, body {
    margin: 0;
    padding: 0;
    background: transparent;
    color: #0f172a;
    font: 16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  #root { padding: 4px 2px 8px; }
  p { margin: 0 0 12px; }
  p:last-child { margin-bottom: 0; }
  strong { color: #0f172a; }
  em { color: #1e293b; }
  ul, ol { margin: 0 0 12px; padding-left: 22px; }
  li { margin: 4px 0; }
  code {
    background: #f1f5f9;
    color: #0f172a;
    padding: 1px 6px;
    border-radius: 6px;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 0.92em;
  }
  pre {
    background: #f1f5f9;
    padding: 10px 12px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 0 0 12px;
  }
  pre code { background: transparent; padding: 0; border-radius: 0; }
  blockquote {
    border-left: 3px solid #2563eb;
    background: #eff6ff;
    margin: 0 0 12px;
    padding: 8px 12px;
    border-radius: 0 8px 8px 0;
    color: #1e3a8a;
  }
  h1, h2, h3 { margin: 14px 0 8px; line-height: 1.3; color: #0f172a; }
  h1 { font-size: 1.25em; }
  h2 { font-size: 1.15em; }
  h3 { font-size: 1.05em; }
  hr { border: none; border-top: 1px solid #e2e8f0; margin: 14px 0; }
  table { border-collapse: collapse; margin: 0 0 12px; width: 100%; }
  th, td { border: 1px solid #e2e8f0; padding: 6px 10px; text-align: left; }
  th { background: #f8fafc; font-weight: 600; }
  /* Tableau trop large (variations, grille de réponses) : il défile de côté
     au lieu d'être coupé ; « ⇠ ⇢ » le signale. */
  .tbl { overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; margin: 0 0 12px; }
  .tbl table { width: auto; min-width: 100%; margin: 0; }
  .tbl-hint { display: none; margin: -6px 0 12px; text-align: center; font-size: 13px; color: #94a3b8; }
  .tbl.more + .tbl-hint { display: block; }
  /* Tableau « fiches » (QCM : N° | Question | Réponse A | B…) : une carte par
     ligne, chaque cellule précédée de l'intitulé de sa colonne. Même règle
     que le site (src/lib/rehype-tables.ts). */
  @media (max-width: 640px) {
    table.stack, table.stack tbody, table.stack tr, table.stack td { display: block; width: 100%; }
    table.stack thead { display: none; }
    table.stack tr {
      box-sizing: border-box;
      margin: 0 0 10px;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      background: #fff;
    }
    table.stack td { border: 0; padding: 3px 0; }
    table.stack td[data-label]::before { content: attr(data-label) " : "; font-weight: 600; color: #64748b; }
  }
  .katex { font-size: 1.05em; }
  .katex-display { margin: 8px 0 12px; overflow-x: auto; overflow-y: hidden; }
  /* Expression LaTeX cassée : affichée en rouge plutôt que de planter. */
  .katex-error { color: #dc2626; }
  img { display: block; max-width: 100%; height: auto; margin: 8px auto 12px; }
</style>
</head>
<body>
<div id="root"></div>
<script type="text/markdown" id="md">${safe}</script>
<script type="application/json" id="maths">${mathsJson}</script>
<script src="https://cdn.jsdelivr.net/npm/marked@13.0.3/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/mhchem.min.js"></script>
<script>
  (function () {
    var src = document.getElementById('md').textContent || '';
    var maths = [];
    try { maths = JSON.parse(document.getElementById('maths').textContent || '[]'); } catch (e) {}
    var root = document.getElementById('root');
    var macros = ${MACROS_JSON};

    function escapeHtml(t) {
      return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function renderMath(m) {
      try {
        return window.katex.renderToString(m.tex, {
          displayMode: !!m.display,
          throwOnError: false,
          errorColor: '#dc2626',
          strict: false,
          trust: true,
          macros: Object.assign({}, macros)
        });
      } catch (e) {
        var d = m.display ? '$$' : '$';
        return '<code>' + escapeHtml(d + m.tex + d) + '</code>';
      }
    }

    var html;
    try {
      html = window.marked.parse(src);
    } catch (e) {
      html = '<p>' + escapeHtml(src) + '</p>';
    }
    // Les repères ne contiennent que des lettres et des chiffres : marked les
    // laisse intacts. On y remet les formules, rendues par KaTeX.
    html = html.replace(/${MATH_TOKEN_PREFIX}(\\d+)${MATH_TOKEN_SUFFIX}/g, function (all, i) {
      var m = maths[Number(i)];
      return m ? renderMath(m) : all;
    });
    root.innerHTML = html;
    layoutTables();

    // Même règle que isRecordTable (site, src/lib/rehype-tables.ts).
    function isRecordTable(headers, bodyRows) {
      if (headers.length < 3 || bodyRows < 2) return false;
      var first = headers[0];
      if (first.math || !first.text) return false;
      var worded = 0;
      for (var i = 1; i < headers.length; i++) {
        if (!headers[i].math && /[A-Za-z\u00C0-\u00FF\u0600-\u06FF]{4,}/.test(headers[i].text)) worded++;
      }
      return worded >= 2;
    }
    function layoutTables() {
      var tables = root.querySelectorAll('table');
      for (var k = 0; k < tables.length; k++) {
        var table = tables[k];
        var ths = table.querySelectorAll('thead th');
        var rows = table.querySelectorAll('tbody tr');
        var headers = [];
        for (var j = 0; j < ths.length; j++) {
          headers.push({ text: (ths[j].textContent || '').trim(), math: !!ths[j].querySelector('.katex') });
        }
        if (isRecordTable(headers, rows.length)) {
          table.classList.add('stack');
          for (var r = 0; r < rows.length; r++) {
            var tds = rows[r].querySelectorAll('td');
            for (var c = 0; c < tds.length; c++) {
              var h = headers[c];
              if (h && !h.math && h.text) tds[c].setAttribute('data-label', h.text);
            }
          }
        } else {
          var wrap = document.createElement('div');
          wrap.className = 'tbl';
          table.parentNode.insertBefore(wrap, table);
          wrap.appendChild(table);
          var hint = document.createElement('div');
          hint.className = 'tbl-hint';
          hint.textContent = '\u21E0 \u21E2';
          wrap.parentNode.insertBefore(hint, wrap.nextSibling);
        }
      }
    }
    function markScrollable() {
      var wraps = root.querySelectorAll('.tbl');
      for (var i = 0; i < wraps.length; i++) {
        wraps[i].classList.toggle('more', wraps[i].scrollWidth > wraps[i].clientWidth + 2);
      }
    }
    markScrollable();

    function postHeight() {
      markScrollable();
      var h = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        root.scrollHeight
      );
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(String(h));
      }
    }
    // Premier ping, puis après que les fonts/CSS distantes soient chargées
    postHeight();
    setTimeout(postHeight, 50);
    setTimeout(postHeight, 250);
    setTimeout(postHeight, 700);
    window.addEventListener('load', postHeight);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(postHeight);
    }
    new ResizeObserver(postHeight).observe(document.body);
  })();
</script>
</body>
</html>`;
}
