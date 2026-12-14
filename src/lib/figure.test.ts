/**
 * Figures des corrections : expressions, description, dessin SVG, refus.
 * Lancer : node --test src/lib/figure.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./figure");
const { compileExpr, parseFigureSpec, renderFigureSvg, replaceFigureBlocks, decodeSpec, refusesFigure, FIGURE_ASK }: Mod =
  await import(new URL("./figure.ts", import.meta.url).href);
type Sub = typeof import("./sub-questions");
const { replaceSections }: Sub = await import(new URL("./sub-questions.ts", import.meta.url).href);

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test("expressions de bac", () => {
  const cases: [string, number, number][] = [
    ["x^2-2x+1", 3, 4],
    ["(x-1)e^(-x)", 0, -1],
    ["ln(x)/x", Math.E, 1 / Math.E],
    ["xln(x)", Math.E, Math.E],
    ["x ln x", Math.E, Math.E],
    ["2x+3", 2, 7],
    ["-x^2", 3, -9],
    ["2^-x", 1, 0.5],
    ["e^x", 1, Math.E],
    ["exp(2x)", 0.5, Math.E],
    ["sqrt(x+1)", 3, 2],
  ];
  for (const [src, x, y] of cases) {
    const f = compileExpr(src);
    assert.ok(f, src);
    assert.ok(near(f!(x), y), `${src}(${x}) = ${f!(x)}`);
  }
  assert.equal(compileExpr("\\frac{1}{x}"), null);
  assert.equal(compileExpr("constructor(x)"), null);
  assert.equal(compileExpr("x +"), null);
  assert.equal(compileExpr("alert(1)"), null);
});

const SPEC = {
  repere: { xmin: -2, xmax: 4, ymin: -2, ymax: 3 },
  courbes: [{ f: "(x-1)e^(-x)", nom: "(C)" }, { f: "nimporte quoi(" }],
  droites: [{ a: 0, b: 0, pointille: true }, { x: -1, nom: "x=-1" }],
  points: [{ x: 1, y: 0, nom: "A" }, { x: "1", y: 2 }],
  cercles: [{ c: [0, 0], r: 1, nom: "<script>" }],
};

test("description validée, éléments illisibles écartés", () => {
  const spec = parseFigureSpec(SPEC)!;
  assert.equal(spec.courbes.length, 1);
  assert.equal(spec.points.length, 1);
  assert.equal(spec.droites.length, 2);
  assert.equal(parseFigureSpec({}), null);
  assert.equal(parseFigureSpec({ courbes: [{ f: "?" }] }), null);
});

test("repère calculé quand il manque", () => {
  const spec = parseFigureSpec({ points: [{ x: 3, y: 5, nom: "B" }] })!;
  assert.ok(spec.repere.xmax >= 3 && spec.repere.ymax >= 5 && spec.repere.xmin <= 0);
});

test("dessin SVG : courbe, axes, textes échappés", () => {
  const svg = renderFigureSvg(parseFigureSpec(SPEC)!);
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("(C)") && svg.includes("x=-1"));
  assert.ok(!svg.includes("<script"));
  assert.ok(svg.includes("&lt;script&gt;"));
  assert.ok(!/NaN|Infinity/.test(svg));
});

test("courbe avec asymptote verticale : le tracé ne relie pas les deux branches", () => {
  const svg = renderFigureSvg(parseFigureSpec({ repere: { xmin: -3, xmax: 3, ymin: -5, ymax: 5 }, courbes: [{ f: "1/x" }] })!);
  const d = /<path d="([^"]+)" fill="none"/.exec(svg)![1];
  assert.ok((d.match(/M/g) ?? []).length >= 2);
});

test("bloc figure remplacé par l'image, bloc illisible retiré", () => {
  const text = "On trace la courbe.\n\n```figure\n" + JSON.stringify(SPEC) + "\n```\n\nFin.\n\n```figure\n{pas du json}\n```";
  const out = replaceFigureBlocks(text);
  assert.equal(out.drawn, 1);
  assert.equal(out.dropped, 1);
  assert.ok(!out.text.includes("```"));
  const m = /!\[Figure\]\(\/api\/plot\?s=([A-Za-z0-9_-]+)\)/.exec(out.text);
  assert.ok(m);
  assert.deepEqual(decodeSpec(m![1]), parseFigureSpec(SPEC));
  assert.equal(decodeSpec("../etc"), null);
});

test("refus de figure repérés, réponses normales non", () => {
  assert.ok(refusesFigure("Je ne peux pas tracer la courbe ici."));
  assert.ok(refusesFigure("En tant qu'IA, je ne peux pas dessiner."));
  assert.ok(refusesFigure("Le tracé est laissé à l'élève."));
  assert.ok(!refusesFigure("On trace la courbe à partir du tableau de valeurs."));
  assert.ok(!refusesFigure("On ne peut pas conclure que f est croissante."));
  assert.ok(FIGURE_ASK.test("3° Tracer la courbe (C) dans le repère."));
  assert.ok(FIGURE_ASK.test("Construire le point G."));
});

test("seules les questions refaites sont remplacées", () => {
  const answer = "## Question 1°\nCalcul.\n\n## Question 2°\nJe ne peux pas tracer.\n\n## Question 3°\nFin.";
  const redo = "## Question 2°\nTableau de valeurs puis tracé.";
  const out = replaceSections(answer, redo, ["2"]);
  assert.ok(out.includes("Calcul.") && out.includes("Tableau de valeurs") && out.includes("Fin."));
  assert.ok(!out.includes("Je ne peux pas"));
});

test("correction enregistrée : le bloc figure devient l'image et suit sa question", async () => {
  const { extractCorrection }: Sub = await import(new URL("./sub-questions.ts", import.meta.url).href);
  const corr = [
    "**1° a)** Calcul.",
    "",
    "**b)** On trace la courbe.",
    "",
    "```figure",
    JSON.stringify({ courbes: [{ f: "x^2", nom: "(P)", xnom: 1 }] }),
    "```",
    "",
    "**2°** Fin.",
  ].join("\n");
  const drawn = replaceFigureBlocks(corr).text;
  const part = extractCorrection(drawn, ["1.b"])!;
  assert.ok(/!\[Figure\]\(\/api\/plot\?s=/.test(part), part);
  assert.ok(!part.includes("Fin."));
  const svg = renderFigureSvg(parseFigureSpec({ courbes: [{ f: "x^2", nom: "(P)", xnom: 1 }] })!);
  assert.ok(svg.includes("(P)"));
});

test("courbe réciproque : points (f(t) ; t)", () => {
  const spec = parseFigureSpec({ repere: { xmin: -1, xmax: 9, ymin: -1, ymax: 3 }, courbes: [{ f: "x^2", de: 0, a: 3, reciproque: true }] })!;
  assert.equal(spec.courbes[0].reciproque, true);
  const svg = renderFigureSvg(spec);
  assert.match(svg, /<path d="M[\d.]+,[\d.]+L/);
  assert.equal(parseFigureSpec({ courbes: [{ f: "x", reciproque: "oui" }] })!.courbes[0].reciproque, undefined);
});

test("figure sans axes et morceaux d'une même courbe", () => {
  const spec = parseFigureSpec({ axes: false, repere: { xmin: -1, xmax: 5, ymin: -5, ymax: 5 }, courbes: [{ f: "1/(x-1)", de: -1, a: 0.99 }, { f: "1/(x-1)", de: 1.01, a: 5 }, { f: "x" }] })!;
  assert.equal(spec.axes, false);
  const svg = renderFigureSvg(spec);
  assert.ok(!svg.includes("marker-end"));
  assert.equal((svg.match(/stroke="#4f46e5"/g) ?? []).length, 2);
  assert.equal((svg.match(/stroke="#dc2626"/g) ?? []).length, 1);
});

test("couleur imposée et géométrie non déformée", () => {
  const spec = parseFigureSpec({ axes: false, repere: { xmin: 0, xmax: 2, ymin: 0, ymax: 6 }, courbes: [{ f: "1+sqrt(1-x^2)", couleur: 2 }, { f: "1-sqrt(1-x^2)", couleur: 2 }, { f: "x", couleur: 1 }] })!;
  assert.equal(parseFigureSpec({ courbes: [{ f: "x", couleur: 9 }] })!.courbes[0].couleur, undefined);
  const svg = renderFigureSvg(spec);
  assert.equal((svg.match(/stroke="#059669"/g) ?? []).length, 2);
  const [w, h] = [Number(/width="(\d+)"/.exec(svg)![1]), Number(/height="(\d+)"/.exec(svg)![1])];
  assert.ok(Math.abs((w - 56) / (h - 56) - 2 / 6) < 0.02, `${w}x${h}`);
});
