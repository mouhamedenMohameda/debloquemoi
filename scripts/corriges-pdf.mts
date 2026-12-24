/**
 * Corrigés BacUp en PDF : une page web par session, imprimée par Chromium, avec
 * le même nettoyage LaTeX et la même mise en page « copie » que le site.
 *
 *   node scripts/corriges-pdf.mts sessions.json content/corriges-bacup
 *
 * sessions.json (corrections lues dans le rag-service, jamais publié) :
 *   [{ "matiere": "maths", "filiere": "C", "annee": 2019, "session": "normale",
 *      "exercices": [{ "numero": 1, "correction": "…", "officielle": true }] }]
 *   correction null : exercice annoncé « pas encore disponible ».
 *   officielle false : correction rédigée sans corrigé officiel, c'est écrit dessus.
 *
 * Il faut Node ≥ 22.18, Playwright avec Chromium, et le site (SITE_URL, par
 * défaut l'adresse publique) pour dessiner les figures.
 */
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import "katex/dist/contrib/mhchem.js";

type Exercice = { numero: string | number; correction: string | null; officielle?: boolean };
type Session = {
  matiere: "maths" | "pc";
  filiere: string;
  annee: number;
  session: "normale" | "complementaire";
  exercices: Exercice[];
};

const SITE = process.env.SITE_URL ?? "https://bac.radar-mr.com";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const load = (p: string) => import(pathToFileURL(path.join(ROOT, p)).href);
const { sanitizeLatex, KATEX_MACROS } = await load("src/lib/latex-sanitize.ts");
const { corrigeBacupName } = await load("src/lib/annales-pdf.ts");
const rehypeCopie = (await load("src/lib/rehype-copie.ts")).default;
const { chromium } = createRequire(import.meta.url)("playwright");

const MATIERE = { maths: "Mathématiques", pc: "Physique-chimie" };

const CSS = `
@page { size: A4; margin: 16mm 16mm 18mm; }
body { margin: 0; color: #1b1b1f; font: 11.5pt/1.55 KaTeX_Main, serif; }
header { border-bottom: 2px solid #c2410c; padding-bottom: 8px; margin-bottom: 14px; }
header b { color: #c2410c; font-size: 11pt; }
h1 { font-size: 17pt; margin: 2px 0; }
header p, .avis { font-size: 9.5pt; color: #5b5b63; margin: 3px 0; }
h2 { font-size: 13.5pt; margin: 20px 0 6px; color: #c2410c; break-after: avoid; }
h3 { font-size: 12pt; break-after: avoid; }
p { margin: .5em 0; }
p.q1, p.q2 { position: relative; }
p.q1 { padding-left: 2.9em; margin-top: .9em; }
p.q2 { padding-left: 4.4em; }
.q-label { position: absolute; left: 0; font-weight: 700; }
p.q2 .q-label { left: 2.9em; font-weight: 600; font-style: italic; }
.katex { font-size: 1.05em; }
.katex-display { margin: .6em 0; break-inside: avoid; }
table { border-collapse: collapse; border-top: 1.5px solid; border-bottom: 1.5px solid; margin: 10px auto; text-align: center; break-inside: avoid; }
th { border-bottom: .75px solid; }
th, td { padding: 4px 10px; }
img { display: block; margin: 10px auto; max-width: 110mm; max-height: 95mm; break-inside: avoid; }
code { font-family: inherit; }
`;

/** Les figures du site deviennent des images dans la page. */
async function inlineImages(md: string): Promise<string> {
  let out = md;
  for (const [, url] of md.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)) {
    const res = await fetch(SITE + url, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`figure illisible (HTTP ${res.status}) : ${url.slice(0, 80)}`);
    const type = res.headers.get("content-type")?.split(";")[0] ?? "image/png";
    out = out.replace(url, `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`);
  }
  return out;
}

async function page(s: Session): Promise<string> {
  const titre = `Bac ${s.filiere} ${s.annee} · session ${s.session === "normale" ? "normale" : "complémentaire"}`;
  const corps: string[] = [];
  for (const e of s.exercices) {
    corps.push(`<h2>Exercice ${e.numero}</h2>`);
    if (!e.correction?.trim()) {
      corps.push(`<p class="avis">Correction pas encore disponible.</p>`);
      continue;
    }
    if (e.officielle === false) corps.push(`<p class="avis">Correction rédigée sans corrigé officiel, non vérifiée.</p>`);
    corps.push(
      renderToStaticMarkup(
        createElement(
          ReactMarkdown,
          {
            remarkPlugins: [remarkGfm, remarkMath],
            rehypePlugins: [
              rehypeCopie,
              [rehypeKatex, { strict: false, throwOnError: false, errorColor: "#dc2626", macros: KATEX_MACROS, trust: true, output: "html" }],
            ],
            urlTransform: (u: string) => u,
          },
          await inlineImages(sanitizeLatex(e.correction)),
        ),
      ),
    );
  }
  const katex = pathToFileURL(path.join(ROOT, "node_modules/katex/dist/katex.min.css")).href;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Corrigé BacUp – ${MATIERE[s.matiere]} – ${titre}</title>
<link rel="stylesheet" href="${katex}"><style>${CSS}</style></head><body>
<header><b>Corrigé BacUp</b><h1>${MATIERE[s.matiere]}</h1><p>${titre} · corrigé rédigé par BacUp, ce n'est pas celui du jury</p></header>
${corps.join("\n")}</body></html>`;
}

const [src, out] = process.argv.slice(2);
if (!src || !out) throw new Error("Usage : node scripts/corriges-pdf.mts sessions.json dossier");
const sessions = JSON.parse(await readFile(src, "utf8")) as Session[];
await mkdir(out, { recursive: true });
const tmp = await mkdtemp(path.join(tmpdir(), "corriges-"));
const browser = await chromium.launch();
let erreurs = 0;
try {
  const queue = [...sessions];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      // Largeur utile d'une page A4 (178 mm) : les débordements se mesurent comme à l'impression.
      const tab = await browser.newPage({ viewport: { width: 673, height: 1000 } });
      for (let s = queue.shift(); s; s = queue.shift()) {
        const name: string = corrigeBacupName(s.matiere, s.filiere, s.annee, s.session);
        const html = path.join(tmp, name.replace(/pdf$/, "html"));
        await writeFile(html, await page(s));
        await tab.goto(pathToFileURL(html).href);
        await tab.evaluate("document.fonts.ready.then(() => true)");
        // Une formule ou un tableau plus large que la page est réduit pour y tenir.
        const { katex, large } = await tab.evaluate(`(() => {
          const right = document.body.getBoundingClientRect().right + 1;
          for (const e of document.querySelectorAll(".katex-display, table")) {
            for (let size = 95; size >= 60; size -= 5) {
              const parts = e.matches("table") ? [e] : [...e.querySelectorAll(".base")];
              if (parts.every((x) => x.getBoundingClientRect().right <= right && x.getBoundingClientRect().left >= -1)) break;
              e.style.fontSize = size + "%";
            }
          }
          return {
            katex: [...document.querySelectorAll(".katex-error")].map((e) => e.textContent),
            large: [...document.querySelectorAll(".katex .base, table, img")]
              .filter((e) => e.getBoundingClientRect().right > right)
              .map((e) => e.textContent.slice(0, 60)),
          };
        })()`);
        if (katex.length) {
          erreurs += katex.length;
          console.error(`${name} : formules illisibles`, katex);
        }
        await tab.pdf({
          path: path.join(out, name),
          format: "A4",
          preferCSSPageSize: true,
          displayHeaderFooter: true,
          headerTemplate: "<span></span>",
          footerTemplate: `<div style="width:100%;text-align:center;font-size:8px;color:#777">BacUp · <span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
        });
        console.log(name, large.length ? `déborde : ${JSON.stringify(large)}` : "");
      }
    }),
  );
} finally {
  await browser.close();
  await rm(tmp, { recursive: true });
}
if (erreurs) process.exitCode = 1;
