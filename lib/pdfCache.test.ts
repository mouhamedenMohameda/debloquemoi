// Tests de `pdfCache.ts` : PDF gardés sur le téléphone.
//
//   bun run lib/pdfCache.test.ts     (ou: npm test)

import { cachedPdf, FILE_MAX, getPdf, pdfFileName, UNVERSIONED_MS, type PdfFs } from "./pdfCache";

let failed = 0;
function eq(label: string, got: unknown, want: unknown): void {
  const [g, w] = [JSON.stringify(got), JSON.stringify(want)];
  if (g !== w) {
    failed++;
    console.error(`✗ ${label}\n    attendu ${w}\n    obtenu  ${g}`);
  } else console.log(`✓ ${label}`);
}

const DIR = "file:///cache/pdf/";
const MB = 1024 * 1024;

function fakeFs() {
  const files = new Map<string, { size: number; at: number; pdf: boolean }>();
  const net = { status: 200, size: 10, pdf: true, cut: false, calls: 0 };
  let tick = Date.now() - 1_000_000;
  const fs: PdfFs = {
    dir: DIR,
    size: async (u) => files.get(u)?.size ?? null,
    modified: async (u) => files.get(u)?.at ?? 0,
    list: async () => [...files.keys()].map((u) => u.slice(DIR.length)),
    mkdir: async () => undefined,
    download: async (_url, to, progress) => {
      net.calls++;
      files.set(to, { size: net.size, at: (tick += 1000), pdf: net.pdf });
      progress(net.size, net.size);
      if (net.cut) throw new Error("coupé");
      return net.status;
    },
    isPdf: async (u) => !!files.get(u)?.pdf,
    move: async (a, b) => {
      files.set(b, files.get(a)!);
      files.delete(a);
    },
    remove: async (u) => void files.delete(u),
  };
  return { fs, files, net };
}

const url = (n: number | string) => `https://bac.radar-mr.com/api/bac/annales-pc/pdf/PC_C_${n}_sn_sujet.pdf`;

{
  const { fs, files, net } = fakeFs();
  const doc = { url: url(2019), version: "a-1" };
  const first = await getPdf(fs, doc);
  eq("téléchargé, rangé sous son nom", first, DIR + pdfFileName(doc));
  eq("ouvert de nouveau : aucun téléchargement", [await getPdf(fs, doc), net.calls], [first, 1]);
  await getPdf(fs, { ...doc, version: "b-2" });
  eq("nouvelle version : téléchargée, l'ancienne retirée", [net.calls, [...files.keys()]], [2, [DIR + pdfFileName({ ...doc, version: "b-2" })]]);
}
{
  const { fs, files, net } = fakeFs();
  const fail = (d: Promise<unknown>) => d.then(() => "ok", (e: Error) => e.message);
  net.cut = true;
  eq("coupé : erreur", await fail(getPdf(fs, { url: url(1) })), "coupé");
  net.cut = false;
  net.status = 404;
  eq("404 : erreur", await fail(getPdf(fs, { url: url(1) })), "HTTP 404");
  net.status = 200;
  net.pdf = false;
  eq("page web au lieu d'un PDF : erreur", await fail(getPdf(fs, { url: url(1) })), "Ce n'est pas un PDF.");
  eq("… et rien n'est gardé", files.size, 0);
}
{
  const { fs, net } = fakeFs();
  eq("gros recueil annoncé : pas gardé", [await getPdf(fs, { url: url(1), bytes: FILE_MAX + 1 }), net.calls], [null, 0]);
  const doc = { url: url(2) };
  await getPdf(fs, doc);
  eq("sans version : bon pendant 30 jours", await cachedPdf(fs, doc), DIR + pdfFileName(doc));
  eq("… puis retéléchargé", await cachedPdf(fs, doc, Date.now() + UNVERSIONED_MS), null);
}
{
  const { fs, files, net } = fakeFs();
  files.set(`${DIR}vieux.part`, { size: 1, at: 0, pdf: true });
  net.size = 24 * MB;
  for (let y = 2010; y < 2016; y++) await getPdf(fs, { url: url(y), version: "1" });
  const kept = [2010, 2011, 2012, 2013, 2014, 2015].filter((y) => files.has(DIR + pdfFileName({ url: url(y), version: "1" })));
  eq("100 Mo au plus : les plus anciens partent", kept, [2012, 2013, 2014, 2015]);
  eq("reste d'un vieux téléchargement retiré", files.has(`${DIR}vieux.part`), false);
}
{
  const names = new Set<string>();
  for (const s of ["C", "D"]) for (let y = 1990; y < 2030; y++) for (const k of ["sujet", "corrige"]) names.add(pdfFileName({ url: `https://x.test/PC_${s}_${y}_sn_${k}.pdf` }));
  eq("un nom par adresse", names.size, 160);
}

if (failed) throw new Error(`${failed} test(s) en échec`);
