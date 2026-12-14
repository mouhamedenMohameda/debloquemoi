/**
 * Figures des corrections : l'IA décrit la figure en données (bloc ```figure
 * JSON```), le site la dessine en SVG. Aucune expression n'est évaluée avec
 * eval : un petit analyseur ne connaît que x, les nombres, + - * / ^ et une
 * liste fermée de fonctions.
 *
 * Bloc attendu (toutes les listes sont facultatives) :
 *   {"repere":{"xmin":-3,"xmax":5,"ymin":-2,"ymax":4},
 *    "courbes":[{"f":"x^2-2x","nom":"(C)","de":-1,"a":3,"xnom":2.5}],
 *    (« "reciproque":true » : courbe de la réciproque, points (f(x) ; x)),
 *    "droites":[{"a":1,"b":0,"nom":"y=x","pointille":true},{"x":2}],
 *    "points":[{"x":1,"y":-1,"nom":"A"}],
 *    "segments":[{"de":[0,0],"a":[1,2]}],
 *    "cercles":[{"c":[0,0],"r":2,"nom":"(Γ)"}]}
 * « "axes":false » : figure de géométrie sans axes ni quadrillage.
 * Deux morceaux d'une même courbe (même « f ») ont la même couleur ;
 * « "couleur":0 » (0 à 5) l'impose, par exemple pour les deux moitiés d'une ellipse.
 */

// ─── Expressions ────────────────────────────────────────────────────────────

type Fn = (x: number) => number;

const FUNCS: Record<string, (v: number) => number> = {
  ln: Math.log,
  log: Math.log,
  exp: Math.exp,
  sqrt: Math.sqrt,
  racine: Math.sqrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  arctan: Math.atan,
  atan: Math.atan,
  sh: Math.sinh,
  ch: Math.cosh,
  th: Math.tanh,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  E: Math.floor,
  floor: Math.floor,
};
const CONSTS: Record<string, number> = { e: Math.E, pi: Math.PI, π: Math.PI };
const isFn = (w: string) => Object.prototype.hasOwnProperty.call(FUNCS, w);
const isConst = (w: string) => Object.prototype.hasOwnProperty.call(CONSTS, w);

type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

function tokenize(src: string): Tok[] | null {
  const out: Tok[] = [];
  const s = src.replace(/\\cdot|×|·/g, "*").replace(/−/g, "-").replace(/\\left|\\right|\\/g, "");
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
    if (num) { out.push({ t: "num", v: Number(num[0].replace(",", ".")) }); i += num[0].length; continue; }
    const id = /^(?:[a-zA-Z]+|π)/.exec(s.slice(i));
    if (id) {
      // Noms collés (« xln », « ex », « sinx ») : on découpe en noms connus,
      // le plus long d'abord (« exp » avant « e »).
      let w = id[0];
      while (w) {
        let k = w.length;
        while (k > 0 && !isFn(w.slice(0, k)) && !isConst(w.slice(0, k)) && w.slice(0, k) !== "x") k--;
        if (!k) return null;
        out.push({ t: "id", v: w.slice(0, k) });
        w = w.slice(k);
      }
      i += id[0].length;
      continue;
    }
    if ("+-*/^()".includes(c)) { out.push({ t: "op", v: c }); i++; continue; }
    if (c === "{") { out.push({ t: "op", v: "(" }); i++; continue; }
    if (c === "}") { out.push({ t: "op", v: ")" }); i++; continue; }
    return null;
  }
  return out;
}

/**
 * Compile une expression en x : « x^2-2x+1 », « (x+1)e^(-x) », « ln(x)/x ».
 * Renvoie null si l'expression n'est pas reconnue.
 */
export function compileExpr(src: string): Fn | null {
  if (typeof src !== "string" || !src.trim() || src.length > 160) return null;
  const parsed = tokenize(src);
  if (!parsed) return null;
  const toks: Tok[] = parsed;
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === "op" && peek()!.v === v;
  // Début d'un facteur (pour la multiplication implicite : 2x, 2(x+1), x ln x).
  const startsFactor = () => {
    const k = peek();
    return !!k && (k.t === "num" || k.t === "id" || (k.t === "op" && k.v === "("));
  };

  function expr(): Fn | null {
    let left = term();
    while (left && (isOp("+") || isOp("-"))) {
      const op = toks[p++].v;
      const right = term();
      if (!right) return null;
      const l = left;
      left = op === "+" ? (x) => l(x) + right(x) : (x) => l(x) - right(x);
    }
    return left;
  }
  function term(): Fn | null {
    let left = unary();
    while (left) {
      if (isOp("*") || isOp("/")) {
        const op = toks[p++].v;
        const right = unary();
        if (!right) return null;
        const l = left;
        left = op === "*" ? (x) => l(x) * right(x) : (x) => l(x) / right(x);
      } else if (startsFactor()) {
        const right = power();
        if (!right) return null;
        const l = left;
        left = (x) => l(x) * right(x);
      } else break;
    }
    return left;
  }
  function unary(): Fn | null {
    if (isOp("-")) { p++; const u = unary(); return u ? (x) => -u(x) : null; }
    if (isOp("+")) { p++; return unary(); }
    return power();
  }
  function power(): Fn | null {
    const base = atom();
    if (!base) return null;
    if (isOp("^")) {
      p++;
      const ex = unary(); // droite-associatif : 2^-x, e^x^2
      if (!ex) return null;
      return (x) => Math.pow(base(x), ex(x));
    }
    return base;
  }
  function atom(): Fn | null {
    const k = toks[p++];
    if (!k) return null;
    if (k.t === "num") { const v = k.v; return () => v; }
    if (k.t === "op" && k.v === "(") {
      const e = expr();
      if (!e || !isOp(")")) return null;
      p++;
      return e;
    }
    if (k.t === "id") {
      if (k.v === "x") return (x) => x;
      if (isConst(k.v)) { const v = CONSTS[k.v]; return () => v; }
      if (isFn(k.v)) {
        const f = FUNCS[k.v];
        // ln(x), ln x, ln^2 n'est pas accepté.
        const arg = isOp("(") ? atom() : power();
        return arg ? (x) => f(arg(x)) : null;
      }
    }
    return null;
  }

  const fn = expr();
  if (!fn || p !== toks.length) return null;
  return fn;
}

// ─── Description de la figure ──────────────────────────────────────────────

export type FigureSpec = {
  repere: { xmin: number; xmax: number; ymin: number; ymax: number };
  axes?: false;
  courbes: { f: string; nom?: string; de?: number; a?: number; xnom?: number; reciproque?: boolean; couleur?: number }[];
  droites: { a?: number; b?: number; x?: number; nom?: string; pointille?: boolean }[];
  points: { x: number; y: number; nom?: string }[];
  segments: { de: [number, number]; a: [number, number]; nom?: string; pointille?: boolean }[];
  cercles: { c: [number, number]; r: number; nom?: string }[];
};

const LIM = { courbes: 6, droites: 12, points: 30, segments: 24, cercles: 10 };
const BIG = 1e4;

const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= BIG ? v : null;
const name = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, 24) : undefined;
const pair = (v: unknown): [number, number] | null => {
  if (!Array.isArray(v) || v.length !== 2) return null;
  const a = num(v[0]);
  const b = num(v[1]);
  return a === null || b === null ? null : [a, b];
};
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);

/** Valide et normalise une description de figure ; null si elle est inutilisable. */
export function parseFigureSpec(raw: unknown): FigureSpec | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const courbes: FigureSpec["courbes"] = [];
  for (const c of list(o.courbes, LIM.courbes)) {
    const r = c as Record<string, unknown>;
    if (!r || typeof r.f !== "string" || !compileExpr(r.f)) continue;
    const de = num(r.de);
    const a = num(r.a);
    const xnom = num(r.xnom);
    courbes.push({ f: r.f, nom: name(r.nom), ...(de !== null ? { de } : {}), ...(a !== null ? { a } : {}), ...(xnom !== null ? { xnom } : {}), ...(r.reciproque === true ? { reciproque: true } : {}),
      ...(Number.isInteger(r.couleur) && (r.couleur as number) >= 0 && (r.couleur as number) < COLORS.length ? { couleur: r.couleur as number } : {}) });
  }
  const droites: FigureSpec["droites"] = [];
  for (const d of list(o.droites, LIM.droites)) {
    const r = d as Record<string, unknown>;
    if (!r) continue;
    const x = num(r.x);
    const a = num(r.a);
    const b = num(r.b);
    const extra = { nom: name(r.nom), pointille: r.pointille === true };
    if (x !== null) droites.push({ x, ...extra });
    else if (a !== null && b !== null) droites.push({ a, b, ...extra });
  }
  const points: FigureSpec["points"] = [];
  for (const q of list(o.points, LIM.points)) {
    const r = q as Record<string, unknown>;
    const x = num(r?.x);
    const y = num(r?.y);
    if (x !== null && y !== null) points.push({ x, y, nom: name(r.nom) });
  }
  const segments: FigureSpec["segments"] = [];
  for (const s of list(o.segments, LIM.segments)) {
    const r = s as Record<string, unknown>;
    const de = pair(r?.de);
    const a = pair(r?.a);
    if (de && a) segments.push({ de, a, nom: name(r.nom), pointille: r.pointille === true });
  }
  const cercles: FigureSpec["cercles"] = [];
  for (const s of list(o.cercles, LIM.cercles)) {
    const r = s as Record<string, unknown>;
    const c = pair(r?.c);
    const rr = num(r?.r);
    if (c && rr !== null && rr > 0) cercles.push({ c, r: rr, nom: name(r.nom) });
  }
  if (!courbes.length && !droites.length && !points.length && !segments.length && !cercles.length) return null;

  // Repère : celui donné, sinon calculé à partir des éléments.
  const rep = (o.repere ?? {}) as Record<string, unknown>;
  let [xmin, xmax, ymin, ymax] = [num(rep.xmin), num(rep.xmax), num(rep.ymin), num(rep.ymax)];
  if (xmin === null || xmax === null || xmax - xmin <= 0) {
    const xs = [
      ...points.map((q) => q.x),
      ...segments.flatMap((s) => [s.de[0], s.a[0]]),
      ...cercles.flatMap((c) => [c.c[0] - c.r, c.c[0] + c.r]),
      ...courbes.filter((c) => !c.reciproque).flatMap((c) => [c.de, c.a].filter((v): v is number => v !== undefined)),
      0,
    ];
    xmin = Math.floor(Math.min(...xs)) - 1;
    xmax = Math.ceil(Math.max(...xs)) + 1;
    if (xmax - xmin < 4) { xmin -= 2; xmax += 2; }
  }
  if (ymin === null || ymax === null || ymax - ymin <= 0) {
    const ys = [
      ...points.map((q) => q.y),
      ...segments.flatMap((s) => [s.de[1], s.a[1]]),
      ...cercles.flatMap((c) => [c.c[1] - c.r, c.c[1] + c.r]),
      0,
    ];
    for (const c of courbes) {
      if (c.reciproque) continue;
      const f = compileExpr(c.f)!;
      for (let i = 0; i <= 50; i++) {
        const x = xmin + ((xmax - xmin) * i) / 50;
        const y = f(x);
        if (Number.isFinite(y) && Math.abs(y) < 50) ys.push(y);
      }
    }
    ymin = Math.floor(Math.min(...ys)) - 1;
    ymax = Math.ceil(Math.max(...ys)) + 1;
  }
  if ((xmax - xmin) / (ymax - ymin) > 50 || (ymax - ymin) / (xmax - xmin) > 50) return null;
  return { repere: { xmin, xmax, ymin, ymax }, ...(o.axes === false ? { axes: false as const } : {}), courbes, droites, points, segments, cercles };
}

// ─── Dessin SVG ─────────────────────────────────────────────────────────────

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();

function niceStep(span: number): number {
  const raw = span / 10;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

const COLORS = ["#4f46e5", "#dc2626", "#059669", "#d97706", "#7c3aed", "#0891b2"];

/** Dessine la figure dans un repère orthonormé (unités égales sur les deux axes). */
export function renderFigureSvg(spec: FigureSpec): string {
  const { xmin, xmax, ymin, ymax } = spec.repere;
  let W = 520;
  const pad = 28;
  let unit = (W - 2 * pad) / (xmax - xmin);
  let H = Math.round((ymax - ymin) * unit + 2 * pad);
  let unitY = unit;
  if (H > 640 && spec.axes === false) {
    // Géométrie : jamais déformée, on rétrécit plutôt la largeur.
    unit = unitY = (640 - 2 * pad) / (ymax - ymin);
    H = 640;
    W = Math.round((xmax - xmin) * unit + 2 * pad);
  }
  // Repère trop haut : unités différentes sur les axes plutôt qu'une image géante.
  if (H > 640) { unitY = (640 - 2 * pad) / (ymax - ymin); H = 640; }
  if (H < 180) { unitY = (180 - 2 * pad) / (ymax - ymin); H = 180; }
  const X = (x: number) => pad + (x - xmin) * unit;
  const Y = (y: number) => H - pad - (y - ymin) * unitY;
  const parts: string[] = [];
  parts.push(`<rect width="${W}" height="${H}" fill="#fff"/>`);
  parts.push(`<defs><clipPath id="z"><rect x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}"/></clipPath>` +
    `<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#334155"/></marker></defs>`);

  // Quadrillage et graduations.
  const sx = niceStep(xmax - xmin);
  const sy = unitY === unit ? sx : niceStep(ymax - ymin);
  const grid: string[] = [];
  const ticks: string[] = [];
  const x0 = Math.min(Math.max(0, xmin), xmax);
  const y0 = Math.min(Math.max(0, ymin), ymax);
  for (let v = Math.ceil(xmin / sx) * sx; v <= xmax + 1e-9; v += sx) {
    grid.push(`M${f2(X(v))},${pad}V${H - pad}`);
    if (Math.abs(v) > 1e-9) ticks.push(`<text x="${f2(X(v))}" y="${f2(Y(y0) + 14)}" text-anchor="middle">${f2(v)}</text>`);
  }
  for (let v = Math.ceil(ymin / sy) * sy; v <= ymax + 1e-9; v += sy) {
    grid.push(`M${pad},${f2(Y(v))}H${W - pad}`);
    if (Math.abs(v) > 1e-9) ticks.push(`<text x="${f2(X(x0) - 5)}" y="${f2(Y(v) + 4)}" text-anchor="end">${f2(v)}</text>`);
  }
  if (spec.axes !== false) {
    parts.push(`<path d="${grid.join("")}" stroke="#e2e8f0" stroke-width="1"/>`);
    parts.push(`<path d="M${pad},${f2(Y(y0))}H${W - pad + 6}" stroke="#334155" stroke-width="1.3" marker-end="url(#ar)"/>`);
    parts.push(`<path d="M${f2(X(x0))},${H - pad}V${pad - 6}" stroke="#334155" stroke-width="1.3" marker-end="url(#ar)"/>`);
    parts.push(`<g font-size="11" fill="#475569" font-family="sans-serif">${ticks.join("")}` +
      `<text x="${f2(X(x0) - 5)}" y="${f2(Y(y0) + 14)}" text-anchor="end">O</text></g>`);
  }

  const labels: string[] = [];
  const draw: string[] = [];

  spec.droites.forEach((d) => {
    const dash = d.pointille ? ` stroke-dasharray="5 4"` : "";
    if (d.x !== undefined) {
      draw.push(`<path d="M${f2(X(d.x))},${pad}V${H - pad}" stroke="#64748b" stroke-width="1.4"${dash} clip-path="url(#z)"/>`);
      if (d.nom) labels.push(`<text x="${f2(X(d.x) + 4)}" y="${pad + 12}">${esc(d.nom)}</text>`);
    } else if (d.a !== undefined && d.b !== undefined) {
      const ya = d.a * xmin + d.b;
      const yb = d.a * xmax + d.b;
      draw.push(`<path d="M${f2(X(xmin))},${f2(Y(ya))}L${f2(X(xmax))},${f2(Y(yb))}" stroke="#64748b" stroke-width="1.4"${dash} clip-path="url(#z)"/>`);
      if (d.nom) {
        if (d.a === 0) {
          // Droite horizontale : étiquette à gauche (la droite est souvent prise par les courbes).
          labels.push(`<text x="${f2(X(xmin) + 4)}" y="${f2(Y(d.b) - 6)}">${esc(d.nom)}</text>`);
        } else {
          // Étiquette là où la droite sort du cadre, côté droit.
          const xl = Math.min(xmax, Math.max(xmin, ((d.a > 0 ? ymax : ymin) - d.b) / d.a));
          const yl = Math.min(ymax, Math.max(ymin, d.a * xl + d.b));
          labels.push(`<text x="${f2(X(xl) - 6)}" y="${f2(Y(yl) + (d.a > 0 ? 14 : -6))}" text-anchor="end">${esc(d.nom)}</text>`);
        }
      }
    }
  });

  spec.courbes.forEach((c, i) => {
    const f = compileExpr(c.f)!;
    // Réciproque : on parcourt t (ordonnée) et on trace (f(t) ; t).
    const inv = !!c.reciproque;
    const [lo, hi] = inv ? [ymin, ymax] : [xmin, xmax];
    const a = Math.max(lo, c.de ?? lo);
    const b = Math.min(hi, c.a ?? hi);
    if (b <= a) return;
    const N = 600;
    const span = inv ? xmax - xmin : ymax - ymin;
    const mid = inv ? (xmin + xmax) / 2 : (ymin + ymax) / 2;
    let d = "";
    let pen = false;
    let prev: number | null = null;
    const seen: [number, number][] = [];
    for (let k = 0; k <= N; k++) {
      const t = a + ((b - a) * k) / N;
      const v = f(t);
      const ok = Number.isFinite(v) && Math.abs(v - mid) < span * 4;
      // Saut énorme entre deux points : asymptote, on lève le crayon.
      if (!ok || (prev !== null && Math.abs(v - prev) > span)) { pen = false; prev = ok ? v : null; if (!ok) continue; }
      const [x, y] = inv ? [v, t] : [t, v];
      d += `${pen ? "L" : "M"}${f2(X(x))},${f2(Y(y))}`;
      pen = true;
      prev = v;
      if (x >= xmin && x <= xmax && y >= ymin && y <= ymax) seen.push([x, y]);
    }
    // Couleur par fonction : les morceaux d'une même courbe restent de la même couleur.
    const firstSame = spec.courbes.findIndex((o) => o.f === c.f && !!o.reciproque === !!c.reciproque);
    const rank = new Set(spec.courbes.slice(0, firstSame).map((o) => `${o.f}|${!!o.reciproque}`)).size;
    const color = COLORS[(c.couleur ?? rank) % COLORS.length];
    draw.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" clip-path="url(#z)"/>`);
    // Étiquette aux trois quarts de la partie visible, décalée selon les courbes.
    // (ou à l'abscisse « xnom » choisie dans la description).
    const at = c.xnom !== undefined && seen.length
      ? seen.reduce((b, q) => (Math.abs(q[0] - c.xnom!) < Math.abs(b[0] - c.xnom!) ? q : b))
      : seen[Math.floor(seen.length * (0.75 - 0.12 * i))] ?? seen[seen.length - 1];
    if (c.nom && at) labels.push(`<text x="${f2(X(at[0]) + 6)}" y="${f2(Y(at[1]) - 10)}" fill="${color}" font-weight="600">${esc(c.nom)}</text>`);
  });

  spec.cercles.forEach((c) => {
    draw.push(`<ellipse cx="${f2(X(c.c[0]))}" cy="${f2(Y(c.c[1]))}" rx="${f2(c.r * unit)}" ry="${f2(c.r * unitY)}" fill="none" stroke="#0f766e" stroke-width="1.8" clip-path="url(#z)"/>`);
    if (c.nom) labels.push(`<text x="${f2(X(c.c[0] + c.r * 0.72) + 4)}" y="${f2(Y(c.c[1] + c.r * 0.72) - 4)}" fill="#0f766e">${esc(c.nom)}</text>`);
  });

  spec.segments.forEach((s) => {
    const dash = s.pointille ? ` stroke-dasharray="5 4"` : "";
    draw.push(`<path d="M${f2(X(s.de[0]))},${f2(Y(s.de[1]))}L${f2(X(s.a[0]))},${f2(Y(s.a[1]))}" stroke="#1e293b" stroke-width="1.8"${dash} clip-path="url(#z)"/>`);
    if (s.nom) labels.push(`<text x="${f2((X(s.de[0]) + X(s.a[0])) / 2 + 4)}" y="${f2((Y(s.de[1]) + Y(s.a[1])) / 2 - 4)}">${esc(s.nom)}</text>`);
  });

  spec.points.forEach((q) => {
    if (q.x < xmin || q.x > xmax || q.y < ymin || q.y > ymax) return;
    draw.push(`<circle cx="${f2(X(q.x))}" cy="${f2(Y(q.y))}" r="3.2" fill="#0f172a"/>`);
    if (q.nom) labels.push(`<text x="${f2(X(q.x) + 6)}" y="${f2(Y(q.y) - 6)}" font-weight="600">${esc(q.nom)}</text>`);
  });

  parts.push(...draw);
  // Contour blanc sous les étiquettes (copie dessous), lisible sur les traits.
  const lab = labels.join("");
  parts.push(`<g font-size="13" font-family="serif" fill="#fff" stroke="#fff" stroke-width="3.5" stroke-linejoin="round">${lab.replace(/ fill="#[0-9a-f]{6}"/g, "")}</g>`);
  parts.push(`<g font-size="13" fill="#0f172a" font-family="serif">${lab}</g>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
}

// ─── Passage dans le texte de la correction ────────────────────────────────

const MAX_SPEC = 3000;

function b64url(s: string): string {
  return Buffer.from(s, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Description encodée pour l'adresse /api/plot?s=… ; null si trop longue. */
export function encodeSpec(spec: FigureSpec): string | null {
  const json = JSON.stringify(spec);
  return json.length > MAX_SPEC ? null : b64url(json);
}

export function decodeSpec(s: string): FigureSpec | null {
  if (!s || s.length > MAX_SPEC * 2 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try {
    const json = Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    return parseFigureSpec(JSON.parse(json));
  } catch {
    return null;
  }
}

const FIGURE_BLOCK = /```\s*figure[^\n]*\n([\s\S]*?)```/gi;

/**
 * Remplace chaque bloc ```figure``` par l'image dessinée. Un bloc illisible
 * est retiré : les étapes de construction écrites restent.
 */
export function replaceFigureBlocks(content: string): { text: string; drawn: number; dropped: number } {
  let drawn = 0;
  let dropped = 0;
  const text = content.replace(FIGURE_BLOCK, (_m, body: string) => {
    let spec: FigureSpec | null = null;
    try {
      spec = parseFigureSpec(JSON.parse(body.trim()));
    } catch {
      spec = null;
    }
    const enc = spec ? encodeSpec(spec) : null;
    if (!enc) { dropped++; return ""; }
    drawn++;
    return `![Figure](/api/plot?s=${enc})`;
  });
  return { text: text.replace(/\n{3,}/g, "\n\n"), drawn, dropped };
}

// ─── Questions de figure ───────────────────────────────────────────────────

/** L'énoncé demande-t-il une figure (tracer, construire, représenter…) ? */
export const FIGURE_ASK =
  /\b(trac(?:er|ez|e)|construi(?:re|sez|t)|repr[ée]sent(?:er|ez)|dessin(?:er|ez)|plac(?:er|ez)\s+(?:les?|des|dans)|faire\s+(?:une|la)\s+figure)\b/iu;

/** Refus ou renvoi de la figure à l'élève dans une réponse de l'IA. */
const REFUSAL =
  /(je\s+ne\s+(?:peux|suis\s+pas\s+en\s+mesure\s+de)\s+(?:pas\s+)?(?:tracer|dessiner|construire|représenter|produire|fournir|afficher|faire)|(?:impossible|pas\s+possible)\s+de\s+(?:tracer|dessiner|construire|représenter)|ne\s+peux\s+pas\s+(?:tracer|dessiner|construire|représenter|afficher)|(?:tracé|figure|dessin|construction)\s+(?:est\s+)?(?:laissée?|à\s+faire)\s+(?:à\s+l['’]élève|par\s+l['’]élève|sur\s+(?:ta|votre)\s+copie)|en\s+tant\s+qu['’](?:IA|intelligence|modèle))/iu;

export function refusesFigure(text: string): boolean {
  return REFUSAL.test(text ?? "");
}
