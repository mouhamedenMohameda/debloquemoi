// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test src/lib/bibliotheque/ajouts.test.ts  (Node >= 22.18)
// Ajouts de l'admin (/admin/bibliotheque) : contrôle des champs, envoi en morceaux,
// noms des annales, publication, retrait, suppression, et fusion dans les listes des élèves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, rm, utimes, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const util: typeof import("../resolve-ts.test-util") = await import(
  new URL("../resolve-ts.test-util.ts", import.meta.url).href
);
util.registerTsResolve();
const A: typeof import("./ajouts") = await import(new URL("./ajouts.ts", import.meta.url).href);
const S: typeof import("./ajouts-store") = await import(new URL("./ajouts-store.ts", import.meta.url).href);
const X: typeof import("./ajouts-actions") = await import(new URL("./ajouts-actions.ts", import.meta.url).href);

type Ajout = import("./ajouts").Ajout;

const NOW = new Date("2026-12-27T12:00:00Z");

async function dossierTemp(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), "biblio-"));
}

/** Un faux PDF de `taille` octets. */
function pdf(taille: number, tete = "%PDF-1.4\n"): Uint8Array {
  const b = new Uint8Array(taille).fill(0x20);
  b.set(new TextEncoder().encode(tete), 0);
  return b;
}

/** Envoie un PDF en morceaux comme le fait la page admin ; renvoie son identifiant. */
async function envoyer(dossier: string, data: Uint8Array, nom = "doc.pdf"): Promise<string> {
  const { envoi, morceaux, taille_morceau } = await S.commencerEnvoi({ octets: data.byteLength, nom }, dossier);
  for (let n = 0; n < morceaux; n++) {
    await S.ajouterMorceau(envoi, n, data.subarray(n * taille_morceau, (n + 1) * taille_morceau), dossier);
  }
  return (await S.terminerEnvoi(envoi, dossier)).id;
}

function ok<T>(r: import("./ajouts").Resultat<T>): T {
  if (!r.ok) assert.fail(`refusé : ${r.erreurs.join(" | ")}`);
  return r.valeur;
}

const COURS = { type: "cours", titre: "Nombres complexes", matiere: "maths", chapitre: "complexes", serie: "CD", pages: "22" };
const OLYMPIADE = { type: "olympiade", titre: "Olympiade nationale 7C", concours: "mauritanie", annee: "2026", langue: "FR" };
const ANNALE = { type: "annale", matiere: "svt", serie: "D", annee: "2026", session: "normale", mention: null };

// ── Champs ──────────────────────────────────────────────────────────────────

test("champs d'un cours : remis en forme, chapitre de la bonne matière", () => {
  const m = ok(A.lireMeta({ ...COURS, titre: "  Nombres   complexes " }, NOW));
  assert.deepEqual(m, { type: "cours", titre: "Nombres complexes", matiere: "maths", chapitre: "complexes", serie: "CD", pages: 22 });
  const r = A.lireMeta({ ...COURS, matiere: "pc" }, NOW);
  assert.equal(r.ok, false);
  assert.match(!r.ok ? r.erreurs.join() : "", /pas de cette matière/);
  assert.equal(A.lireMeta({ ...COURS, pages: "0" }, NOW).ok, false);
  assert.equal(A.lireMeta({ ...COURS, serie: "E" }, NOW).ok, false);
  assert.equal(A.lireMeta({ ...COURS, titre: "x" }, NOW).ok, false);
});

test("champs d'une olympiade et d'une annale : concours, année, série, session", () => {
  assert.equal(ok(A.lireMeta(OLYMPIADE, NOW)).type, "olympiade");
  assert.equal(A.lireMeta({ ...OLYMPIADE, concours: "bac" }, NOW).ok, false, "le bac n'est pas un concours d'olympiade");
  assert.equal(A.lireMeta({ ...OLYMPIADE, annee: "2031" }, NOW).ok, false);
  assert.deepEqual(ok(A.lireMeta(ANNALE, NOW)), { type: "annale", matiere: "svt", serie: "D", annee: 2026, session: "normale", mention: null });
  assert.equal(A.lireMeta({ ...ANNALE, serie: "CD" }, NOW).ok, false);
  assert.equal(A.lireMeta({ ...ANNALE, session: "rattrapage" }, NOW).ok, false);
  assert.equal(A.lireMeta({ ...ANNALE, mention: "brouillon" }, NOW).ok, false);
  assert.equal(A.lireMeta({ type: "video" }, NOW).ok, false);
});

test("un PDF se reconnaît à « %PDF- » au début", () => {
  assert.equal(A.estPdf(pdf(100)), true);
  assert.equal(A.estPdf(pdf(100, "<html>")), false);
  assert.equal(A.estPdf(new TextEncoder().encode("\n\n%PDF-1.7")), true);
});

// ── Noms des annales ────────────────────────────────────────────────────────

test("nom d'une annale : forme du rag-service, premier nom libre", () => {
  const m = ok(A.lireMeta({ ...ANNALE, session: "complementaire", mention: "nonofficiel" }, NOW)) as import("./ajouts").MetaAnnale;
  assert.equal(A.nomAnnale(m, "corrige"), "SVT_D_2026_sc_corrige_nonofficiel.pdf");
  assert.equal(A.nomAnnale(m, "corrige", 3), "SVT_D_2026_sc_corrige_nonofficiel_3.pdf");
  const pris = new Set([A.nomAnnale(m, "sujet"), A.nomAnnale(m, "sujet", 2)]);
  assert.equal(A.nomAnnaleLibre(m, "sujet", pris), "SVT_D_2026_sc_sujet_nonofficiel_3.pdf");
  const plein = new Set(Array.from({ length: 9 }, (_, i) => A.nomAnnale(m, "sujet", i + 1)));
  assert.equal(A.nomAnnaleLibre(m, "sujet", plein), null);
});

// ── Envoi en morceaux ───────────────────────────────────────────────────────

test("envoi en morceaux : le PDF est réassemblé à l'octet près", async () => {
  const d = await dossierTemp();
  try {
    const data = pdf(A.MORCEAU_OCTETS * 2 + 12345);
    for (let i = 100; i < data.length; i += 997) data[i] = i % 251;
    const id = await envoyer(d, data, "cours.pdf");
    const st = await S.statPdf(id, d);
    assert.equal(st?.octets, data.byteLength);
    const { readFile } = await import("node:fs/promises");
    assert.deepEqual(new Uint8Array(await readFile(st!.chemin)), data);
    assert.deepEqual(await readdir(path.join(d, "envois")), [], "les morceaux sont effacés");
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("envoi refusé : pas un PDF, trop lourd, morceau incomplet ou manquant", async () => {
  const d = await dossierTemp();
  try {
    await assert.rejects(S.commencerEnvoi({ octets: A.MAX_OCTETS + 1, nom: "gros.pdf" }, d), /trop lourd/);
    await assert.rejects(S.commencerEnvoi({ octets: 20_000, nom: "image.png" }, d), /PDF/);
    await assert.rejects(S.commencerEnvoi({ octets: 100, nom: "vide.pdf" }, d), /trop petit/);

    const faux = pdf(20_000, "<html><script>");
    const e1 = await S.commencerEnvoi({ octets: faux.byteLength, nom: "faux.pdf" }, d);
    await assert.rejects(S.ajouterMorceau(e1.envoi, 0, faux, d), (e: Error & { status?: number }) => e.status === 415);

    const vrai = pdf(A.MORCEAU_OCTETS + 10);
    const e2 = await S.commencerEnvoi({ octets: vrai.byteLength, nom: "a.pdf" }, d);
    await assert.rejects(S.ajouterMorceau(e2.envoi, 0, vrai.subarray(0, 1000), d), /incomplet/);
    await S.ajouterMorceau(e2.envoi, 0, vrai.subarray(0, A.MORCEAU_OCTETS), d);
    await assert.rejects(S.terminerEnvoi(e2.envoi, d), /manquant/);
    await assert.rejects(S.ajouterMorceau(e2.envoi, 5, vrai.subarray(0, 10), d), /hors du fichier/);
    await assert.rejects(S.terminerEnvoi("0".repeat(24), d), /inconnu/);
    await assert.rejects(S.terminerEnvoi("../../etc/passwd", d), /inconnu/);
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

// ── Ajouts : brouillon, publication, modification, suppression ──────────────

test("cours : brouillon invisible, puis publié dans la Bibliothèque", async () => {
  const d = await dossierTemp();
  try {
    const fid = await envoyer(d, pdf(20_000), "complexes.pdf");
    const e = ok(await X.creerAjout({ meta: COURS, fichiers: { fichier: fid } }, { dossier: d, now: NOW }, { fichier: "complexes.pdf" }));
    assert.equal(e.etat, "brouillon");
    let cat = await S.lireCatalogue(d);
    assert.deepEqual(A.ajoutsPublics(cat.entrees).cours, []);
    assert.equal(A.fichierPublie(cat.entrees, fid), null, "un brouillon ne se télécharge pas");

    ok(await X.changerEtat(e.id, "publie", { dossier: d, now: NOW }));
    cat = await S.lireCatalogue(d);
    const [c] = A.ajoutsPublics(cat.entrees).cours;
    assert.equal(c.title, "Nombres complexes");
    assert.deepEqual(c.chapters, ["complexes"]);
    assert.equal(c.url, `/api/bibliotheque/fichier/${fid}.pdf`);
    assert.equal(c.author, "BacUp");
    assert.match(c.note!.fr, /Terminale C et D · 22 pages/);
    assert.equal(A.fichierPublie(cat.entrees, fid)?.nom, "complexes.pdf");

    ok(await X.changerEtat(e.id, "brouillon", { dossier: d, now: NOW }));
    assert.deepEqual(A.ajoutsPublics((await S.lireCatalogue(d)).entrees).cours, [], "retiré : plus visible");
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("fichiers exigés, et un PDF ne sert qu'à un seul ajout", async () => {
  const d = await dossierTemp();
  try {
    const r1 = await X.creerAjout({ meta: COURS, fichiers: {} }, { dossier: d, now: NOW });
    assert.equal(r1.ok, false);
    const r2 = await X.creerAjout({ meta: ANNALE, fichiers: {} }, { dossier: d, now: NOW });
    assert.match(!r2.ok ? r2.erreurs.join() : "", /sujet, le corrigé/);
    const r3 = await X.creerAjout({ meta: COURS, fichiers: { fichier: "f".repeat(24) } }, { dossier: d, now: NOW });
    assert.match(!r3.ok ? r3.erreurs.join() : "", /introuvable/);

    const fid = await envoyer(d, pdf(20_000));
    ok(await X.creerAjout({ meta: COURS, fichiers: { fichier: fid } }, { dossier: d, now: NOW }));
    const r4 = await X.creerAjout({ meta: OLYMPIADE, fichiers: { sujet: fid } }, { dossier: d, now: NOW });
    assert.match(!r4.ok ? r4.erreurs.join() : "", /déjà attaché/);
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("olympiade : sujet et corrigé, corrigé retiré ensuite", async () => {
  const d = await dossierTemp();
  try {
    const s = await envoyer(d, pdf(20_000));
    const c = await envoyer(d, pdf(30_000));
    const e = ok(
      await X.creerAjout({ meta: { ...OLYMPIADE, titre_ar: "أولمبياد" }, etat: "publie", fichiers: { sujet: s, corrige: c } }, { dossier: d, now: NOW }),
    );
    let [p] = A.ajoutsPublics((await S.lireCatalogue(d)).entrees).olympiades;
    assert.equal(p.competition, "mauritanie");
    assert.equal(p.year, 2026);
    assert.deepEqual(p.title, { fr: "Olympiade nationale 7C", ar: "أولمبياد" });
    assert.deepEqual(p.files.map((f) => f.kind), ["sujet", "corrige"]);

    ok(await X.modifierAjout(e.id, { meta: OLYMPIADE, fichiers: { corrige: null } }, { dossier: d, now: NOW }));
    [p] = A.ajoutsPublics((await S.lireCatalogue(d)).entrees).olympiades;
    assert.deepEqual(p.files.map((f) => f.kind), ["sujet"]);
    assert.equal(p.title.ar, "Olympiade nationale 7C", "sans titre arabe : le titre français");
    assert.equal(await S.statPdf(c, d), null, "le corrigé retiré part à la corbeille");
    assert.ok((await readdir(path.join(d, "corbeille"))).some((n) => n.startsWith(c)));
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("annale : nom libre à la publication, à côté de l'archive, gardé quand le PDF est remplacé", async () => {
  const d = await dossierTemp();
  try {
    // L'archive a déjà le sujet officiel de SVT D 2026 sn.
    const archive = new Set(["SVT_D_2026_sn_sujet.pdf"]);
    let appels = 0;
    const opts = { dossier: d, now: NOW, nomsPris: async () => (appels++, new Set(archive)) };

    const s1 = await envoyer(d, pdf(20_000));
    const brouillon = ok(await X.creerAjout({ meta: ANNALE, fichiers: { sujet: s1 } }, opts));
    assert.equal((brouillon as import("./ajouts").AnnaleAjout).sujet?.public, undefined, "pas de nom tant que c'est un brouillon");
    assert.equal(appels, 0);

    const pub = ok(await X.changerEtat(brouillon.id, "publie", opts)) as import("./ajouts").AnnaleAjout;
    assert.equal(pub.sujet?.public, "SVT_D_2026_sn_sujet_2.pdf");

    const s2 = await envoyer(d, pdf(25_000));
    const c2 = await envoyer(d, pdf(26_000));
    const autre = ok(await X.creerAjout({ meta: ANNALE, etat: "publie", fichiers: { sujet: s2, corrige: c2 } }, opts)) as import("./ajouts").AnnaleAjout;
    assert.equal(autre.sujet?.public, "SVT_D_2026_sn_sujet_3.pdf");
    assert.equal(autre.corrige?.public, "SVT_D_2026_sn_corrige.pdf");

    // Remplacer le sujet : même nom public, nouvelle version, l'ancien à la corbeille.
    const s3 = await envoyer(d, pdf(27_000));
    const remplace = ok(await X.modifierAjout(pub.id, { meta: ANNALE, fichiers: { sujet: s3 } }, opts)) as import("./ajouts").AnnaleAjout;
    assert.equal(remplace.sujet?.public, "SVT_D_2026_sn_sujet_2.pdf");
    assert.equal(remplace.sujet?.id, s3);
    assert.equal(await S.statPdf(s1, d), null);

    // Changer l'année d'une annale publiée : nouveau nom.
    const deplace = ok(await X.modifierAjout(pub.id, { meta: { ...ANNALE, annee: "2025" } }, opts)) as import("./ajouts").AnnaleAjout;
    assert.equal(deplace.sujet?.public, "SVT_D_2025_sn_sujet.pdf");

    // Fusion dans l'index des élèves : à son année et sa session, après l'archive.
    const entrees = (await S.lireCatalogue(d)).entrees;
    type F = { file: string; bytes?: number; v?: string };
    const index = {
      filiere_id: "D",
      years: [{ annee: 2026, sessions: [{ session: "normale" as const, sujets: [{ file: "SVT_D_2026_sn_sujet.pdf", bytes: 1 }] as F[], corriges: [] as F[] }] }],
      recueils: [],
    };
    const fusion = A.avecAnnalesAjoutees("svt", index, "D", entrees);
    assert.deepEqual(fusion.years.map((y) => y.annee), [2026, 2025]);
    assert.deepEqual(fusion.years[0].sessions[0].sujets.map((f) => f.file), ["SVT_D_2026_sn_sujet.pdf", "SVT_D_2026_sn_sujet_3.pdf"]);
    assert.deepEqual(fusion.years[0].sessions[0].corriges.map((f) => f.file), ["SVT_D_2026_sn_corrige.pdf"]);
    assert.equal(fusion.years[1].sessions[0].sujets[0].v, s3, "la version est l'identifiant du fichier");
    assert.deepEqual(A.avecAnnalesAjoutees("svt", index, "C", entrees), index, "autre série : rien");
    assert.deepEqual(A.avecAnnalesAjoutees("pc", index, "D", entrees), index, "autre matière : rien");
    assert.equal(A.annaleAjoutee(entrees, "svt", "SVT_D_2025_sn_sujet.pdf")?.id, s3);
    assert.equal(A.annaleAjoutee(entrees, "svt", "SVT_D_2026_sn_sujet.pdf"), null, "un PDF de l'archive n'est pas caché");

    // Une annale retirée disparaît des élèves.
    ok(await X.changerEtat(autre.id, "brouillon", opts));
    const apres = A.avecAnnalesAjoutees("svt", index, "D", (await S.lireCatalogue(d)).entrees);
    assert.deepEqual(apres.years[0].sessions[0].corriges, []);
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("annale : la publication attend la liste de l'archive quand elle ne répond pas", async () => {
  const d = await dossierTemp();
  try {
    const s = await envoyer(d, pdf(20_000));
    const r = await X.creerAjout(
      { meta: ANNALE, etat: "publie", fichiers: { sujet: s } },
      { dossier: d, now: NOW, nomsPris: async () => { throw new Error("rag-service arrêté"); } },
    );
    assert.equal(r.ok, false);
    assert.match(!r.ok ? r.erreurs.join() : "", /réessaie/);
    assert.deepEqual((await S.lireCatalogue(d)).entrees, [], "rien n'est enregistré");
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("suppression : l'entrée et ses PDF partent à la corbeille", async () => {
  const d = await dossierTemp();
  try {
    const fid = await envoyer(d, pdf(20_000));
    const e = ok(await X.creerAjout({ meta: COURS, etat: "publie", fichiers: { fichier: fid } }, { dossier: d, now: NOW }));
    ok(await X.supprimerAjout(e.id, { dossier: d }));
    assert.deepEqual((await S.lireCatalogue(d)).entrees, []);
    const corbeille = await readdir(path.join(d, "corbeille"));
    assert.ok(corbeille.some((n) => n.startsWith(e.id) && n.endsWith(".json")));
    assert.ok(corbeille.some((n) => n.startsWith(fid) && n.endsWith(".pdf")));
    assert.equal((await X.supprimerAjout(e.id, { dossier: d })).ok, false);
    assert.equal((await X.supprimerAjout("../x", { dossier: d })).ok, false);
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("modifications simultanées : aucune n'efface l'autre", async () => {
  const d = await dossierTemp();
  try {
    const ids = await Promise.all([1, 2, 3, 4].map(() => envoyer(d, pdf(20_000))));
    await Promise.all(ids.map((fid, i) => X.creerAjout({ meta: { ...COURS, titre: `Cours ${i}` }, fichiers: { fichier: fid } }, { dossier: d })));
    assert.equal((await S.lireCatalogue(d)).entrees.length, 4);
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("PDF envoyés mais jamais attachés : à la corbeille au bout d'un jour", async () => {
  const d = await dossierTemp();
  try {
    const garde = await envoyer(d, pdf(20_000));
    ok(await X.creerAjout({ meta: COURS, fichiers: { fichier: garde } }, { dossier: d }));
    const orphelin = await envoyer(d, pdf(20_000));
    const recent = await envoyer(d, pdf(20_000));
    const vieux = new Date(Date.now() - 2 * 24 * 3600 * 1000);
    await utimes(S.cheminPdf(orphelin, d), vieux, vieux);
    await utimes(S.cheminPdf(garde, d), vieux, vieux);
    assert.equal(await S.rangerOrphelins(d), 1);
    assert.equal(await S.statPdf(orphelin, d), null);
    assert.ok(await S.statPdf(garde, d));
    assert.ok(await S.statPdf(recent, d));
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("liste illisible : erreur, jamais écrasée", async () => {
  const d = await dossierTemp();
  try {
    await mkdir(d, { recursive: true });
    await writeFile(path.join(d, "catalogue.json"), "{ pas du json");
    await assert.rejects(S.lireCatalogue(d));
    await assert.rejects(X.creerAjout({ meta: COURS, fichiers: {} }, { dossier: d }));
    const { readFile } = await import("node:fs/promises");
    assert.equal(await readFile(path.join(d, "catalogue.json"), "utf8"), "{ pas du json");
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test("dossier par défaut hors du dépôt, réglable", () => {
  assert.equal(S.dossierBibliotheque({}), "/opt/debloquemoi-data/bibliotheque");
  assert.equal(S.dossierBibliotheque({ BIBLIOTHEQUE_DIR: " /srv/b " }), "/srv/b");
});

// Pour que `Ajout` reste utilisé si les tests changent.
export type _A = Ajout;
