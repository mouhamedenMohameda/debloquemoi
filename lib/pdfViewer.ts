/**
 * Lecteur PDF de la Bibliothèque (sans React, testé par lib/library.test.ts).
 *
 * - iPhone : le WebView affiche un PDF nativement, on lui donne l'adresse.
 * - Android : le WebView n'affiche pas les PDF. On charge pdf.js (cdnjs) dans
 *   une page dont l'origine est celle du PDF (baseUrl), pour que la page puisse
 *   lire le fichier sans autorisation spéciale, puis on dessine les pages à la
 *   demande, au fil du défilement.
 *
 * Rien n'est copié chez BacUp : le fichier vient directement de sa source.
 */

export const PDFJS_VERSION = "4.10.38";
const PDFJS_BASE = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}`;

// Sans `URL` : celui de React Native ne connaît pas toutes les propriétés.
const HTTPS_URL = /^https:\/\/([a-z0-9.-]+\.[a-z]{2,})(?::\d+)?\/\S*$/i;

/** Seules les adresses https s'ouvrent dans le lecteur. */
export function isViewablePdfUrl(url: unknown): url is string {
  return typeof url === "string" && HTTPS_URL.test(url);
}

/** « https://maurimath.net/ » : l'origine du PDF, qui sert de baseUrl à la page Android. */
export function pdfOrigin(url: string): string {
  const m = /^https:\/\/[^/]+/i.exec(url);
  return m ? `${m[0].toLowerCase()}/` : "about:blank";
}

export type PdfViewerMessage =
  | { type: "progress"; loaded: number; total: number }
  | { type: "loaded"; pages: number }
  | { type: "error"; message: string };

export function parsePdfViewerMessage(data: string): PdfViewerMessage | null {
  try {
    const m = JSON.parse(data) as PdfViewerMessage;
    if (m && (m.type === "progress" || m.type === "loaded" || m.type === "error")) return m;
  } catch {
    // message étranger : ignoré
  }
  return null;
}

/** Texte sûr à placer dans un <script> : JSON, sans « </script> » possible. */
function scriptString(s: string): string {
  return JSON.stringify(s).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/** Au-delà, la page Android télécharge le PDF elle-même : le WebView refuse une page de plus de 20 Mo. */
export const PDF_INLINE_MAX = 12 * 1024 * 1024;

/** Page HTML du lecteur Android : dessine les pages visibles du PDF, donné en base64 (copie du téléphone) ou téléchargé. */
export function pdfViewerHtml(url: string, background = "#fff8ef", base64: string | null = null): string {
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=5, user-scalable=yes">
<style>
  html,body{margin:0;padding:0;background:${background};}
  #pages{padding:8px 6px 40px;}
  .page{position:relative;margin:0 auto 10px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.15);}
  .page canvas{display:block;width:100%;height:100%;}
</style></head>
<body><div id="pages"></div>
${base64 ? `<script type="application/octet-stream" id="pdf">${base64.replace(/[^A-Za-z0-9+/=]/g, "")}</script>` : ""}
<script type="module">
  const URL_PDF = ${scriptString(url)};
  const post = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m));
  const fail = (e) => post({ type: "error", message: String((e && e.message) || e || "erreur") });
  try {
    const pdfjsLib = await import(${scriptString(`${PDFJS_BASE}/pdf.min.mjs`)});
    pdfjsLib.GlobalWorkerOptions.workerSrc = ${scriptString(`${PDFJS_BASE}/pdf.worker.min.mjs`)};

    const inline = document.getElementById("pdf");
    const bytes = inline ? Uint8Array.from(atob(inline.textContent), (c) => c.charCodeAt(0)) : await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", URL_PDF);
      xhr.responseType = "arraybuffer";
      xhr.timeout = 120000;
      xhr.onprogress = (e) => post({ type: "progress", loaded: e.loaded, total: e.lengthComputable ? e.total : 0 });
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(new Uint8Array(xhr.response)) : reject(new Error("HTTP " + xhr.status)));
      xhr.onerror = () => reject(new Error("network"));
      xhr.ontimeout = () => reject(new Error("timeout"));
      xhr.send();
    });

    // isEvalSupported: false : aucune police du PDF ne peut exécuter de code.
    const pdf = await pdfjsLib.getDocument({ data: bytes, isEvalSupported: false, enableXfa: false }).promise;
    post({ type: "loaded", pages: pdf.numPages });

    const container = document.getElementById("pages");
    const width = () => container.clientWidth - 12;
    const first = await pdf.getPage(1);
    const ratio = first.getViewport({ scale: 1 }).height / first.getViewport({ scale: 1 }).width;
    const slots = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const div = document.createElement("div");
      div.className = "page";
      div.style.width = width() + "px";
      div.style.height = Math.round(width() * ratio) + "px";
      div.dataset.n = String(n);
      container.appendChild(div);
      slots.push(div);
    }
    const drawn = new Set();
    async function draw(div) {
      const n = Number(div.dataset.n);
      if (drawn.has(n)) return;
      drawn.add(n);
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const cssWidth = width();
      const scale = (cssWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2.5);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      div.style.height = Math.round((cssWidth * base.height) / base.width) + "px";
      div.appendChild(canvas);
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && draw(e.target).catch(fail)),
      { rootMargin: "800px 0px" },
    );
    slots.forEach((d) => io.observe(d));
  } catch (e) {
    fail(e);
  }
</script></body></html>`;
}
