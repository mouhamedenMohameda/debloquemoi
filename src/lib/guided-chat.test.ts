import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./guided-chat");
const g: Mod = await import(new URL("./guided-chat.ts", import.meta.url).href);
type Analysis = import("./catalog").AnalyzeResult;

const env = { EXERCISE_PASS_SECRET: "secret-de-test" };
const ex = "Exercice 3 : On considère la suite (u_n) définie par u_0 = 1 et u_{n+1} = (2u_n + 3)/(u_n + 4). 1) Montrer que 0 < u_n < 1.";

test("bêta coupée par défaut", () => {
  assert.equal(g.betaMode({}), "off");
  assert.equal(g.hasBetaAccess({ userId: 1, isAdmin: true }, {}), false);
});

test("mode admin : admins et comptes listés seulement", () => {
  const e = { GUIDED_CHAT_BETA: "admin", GUIDED_CHAT_USERS: "7, 12 ,x" };
  assert.equal(g.hasBetaAccess({ userId: 1, isAdmin: true }, e), true);
  assert.equal(g.hasBetaAccess({ userId: 12, isAdmin: false }, e), true);
  assert.equal(g.hasBetaAccess({ userId: 3, isAdmin: false }, e), false);
});

test("mode on : tout le monde ; valeur inconnue = coupé", () => {
  assert.equal(g.hasBetaAccess({ userId: 3, isAdmin: false }, { GUIDED_CHAT_BETA: "ON" }), true);
  assert.equal(g.hasBetaAccess({ userId: 3, isAdmin: true }, { GUIDED_CHAT_BETA: "yes" }), false);
});

test("plafond et prix fixés", () => {
  assert.equal(g.GUIDED_CHAT_MAX_STUDENT_MESSAGES, 5);
  assert.equal(g.GUIDED_CHAT_PRICE_CREDITS, 3);
});

const occ = (id: string, annee: number, extra: Partial<import("./catalog").AnalyzeOccurrence> = {}) => ({
  id,
  annee,
  session: "Normale",
  exercice_numero: 2,
  chapitre: "suites",
  enonce: `Énoncé ${id}`,
  correction: null,
  ...extra,
});

test("annale du même type : corrigé officiel avant l'année, jamais l'exercice lui-même", () => {
  const a: Analysis = {
    status: "matched",
    filiere_id: "C",
    best_score: 0.9,
    exercise: { id: "self", annee: 2022, session: "Normale", exercice_numero: 3, score: 0.9, enonce: "x", correction: "c" },
    notions: [
      {
        notion_id: "n1",
        label: "Suites récurrentes",
        lesson: null,
        years: [],
        occurrences: [
          occ("self", 2022, { correction: "c" }),
          occ("recent-sans-corrige", 2023),
          occ("ancien-officiel", 2015, { correction: "corr", correction_officielle: true }),
          occ("non-verifie", 2021, { correction: "corr", correction_officielle: false }),
        ],
      },
    ],
  };
  const pick = g.pickSameTypeAnnale(a)!;
  assert.equal(pick.id, "ancien-officiel");
  assert.equal(pick.verified, true);
  assert.equal(pick.notion, "Suites récurrentes");
  const self = g.matchedAnnale(a)!;
  assert.equal(self.id, "self");
  assert.equal(g.examLabel(self, "C"), "Bac 2022 – session normale – série C – exercice 3");
});

test("annale : passe à la notion suivante si la première est vide, null sinon", () => {
  const a: Analysis = {
    status: "detected",
    filiere_id: "D",
    best_score: 0.4,
    notions: [
      { notion_id: "a", label: "A", lesson: null, years: [], occurrences: [occ("vide", 2020, { enonce: "  " })] },
      { notion_id: "b", label: "B", lesson: null, years: [], occurrences: [occ("b1", 2019, { session: "Complémentaire" })] },
    ],
  };
  const p = g.pickSameTypeAnnale(a)!;
  assert.equal(p.id, "b1");
  assert.equal(p.session, "complementaire");
  assert.equal(g.pickSameTypeAnnale({ status: "unknown", filiere_id: "C", best_score: 0 }), null);
  assert.equal(g.pickSameTypeAnnale(null), null);
});

test("mention du bac écrite par le serveur, sans invention", () => {
  const same = g.pickSameTypeAnnale({
    status: "detected",
    filiere_id: "C",
    best_score: 0.5,
    notions: [{ notion_id: "n", label: "Récurrence", lesson: null, years: [], occurrences: [occ("o", 2018)] }],
  });
  assert.match(g.bacMention(null, same, "C"), /Bac 2018 – session normale – série C – exercice 2/);
  assert.match(g.bacMention(null, null, "C"), /pas trouvé/);
  assert.match(g.bacMention(null, same, "C", true), /باك 2018/);
});

test("jeton : aller-retour, mauvais élève, autre énoncé, expiré, falsifié", () => {
  const now = 1_000_000;
  const s = { userId: 9, conv: g.newConversationId(), fp: g.statementFingerprint(ex), count: 2, exp: now + 1000 };
  const t = g.makeChatToken(s, env)!;
  assert.deepEqual(g.readChatToken(t, 9, `  ${ex.toUpperCase()} `, now, env), s);
  assert.equal(g.readChatToken(t, 10, ex, now, env), null);
  assert.equal(g.readChatToken(t, 9, ex + " autre", now, env), null);
  assert.equal(g.readChatToken(t, 9, ex, now + 2000, env), null);
  const forged = t.replace(".2.", ".0.");
  assert.equal(g.readChatToken(forged, 9, ex, now, env), null);
  assert.equal(g.makeChatToken(s, {}), null);
});

test("compteur en mémoire : refuse un ancien jeton rejoué", () => {
  const seen = new g.SeenCounts();
  const now = 0;
  assert.equal(seen.isFresh("c", 0, now), true);
  seen.record("c", 3, 100, now);
  assert.equal(seen.isFresh("c", 2, now), false);
  assert.equal(seen.isFresh("c", 3, now), true);
  assert.equal(seen.isFresh("c", 1, 200), true); // expiré
});

test("consignes : pas de bac inventé, méthode nommée, dernier tour clos", () => {
  const ctx = { filiere: "C", subjectName: "Mathématiques" };
  const o = g.openerMessages(ex, ctx);
  assert.equal(o[0].role, "system");
  assert.match(o[0].content, /Ne cite AUCUN sujet de bac/);
  assert.match(o[0].content, /Méthode : /);
  const hist = Array.from({ length: 10 }, (_, i) => ({ role: (i % 2 ? "assistant" : "user") as "user" | "assistant", content: `m${i}` }));
  const f = g.followUpMessages(ex, hist, "J'ai trouvé u_1 = 1", 2, "message", ctx);
  // système + énoncé + accusé + 4 derniers + message de l'élève
  assert.equal(f.length, 3 + g.LIMITS.historyMessages + 1);
  assert.equal(f.at(-1)!.content, "J'ai trouvé u_1 = 1");
  assert.doesNotMatch(f[0].content, /DERNIÈRE/);
  const last = g.followUpMessages(ex, hist, "et ensuite ?", g.GUIDED_CHAT_MAX_STUDENT_MESSAGES, "plan", ctx);
  assert.match(last[0].content, /DERNIÈRE/);
  assert.match(last[0].content, /PLAN DÉTAILLÉ/);
  assert.match(last.at(-1)!.content, /plan détaillé/);
});

test("consignes : messages trop longs coupés", () => {
  const f = g.followUpMessages("a".repeat(20000), [], "b".repeat(5000), 1, "message", { filiere: null, subjectName: "Maths" });
  assert.ok(f[1].content.length < g.LIMITS.exercise + 100);
  assert.ok(f.at(-1)!.content.length <= g.LIMITS.message + 1);
});
