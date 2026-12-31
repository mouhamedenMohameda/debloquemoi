// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test src/lib/videos/videos.test.ts  (Node >= 22.18)
// Vidéos par notion (/admin/videos) : sommaire de l'outil vidéo, champs, envoi en
// morceaux avec contrôle du sha256, stockage objet (signature S3), et ce que lit l'appli.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";

const util: typeof import("../resolve-ts.test-util") = await import(
  new URL("../resolve-ts.test-util.ts", import.meta.url).href
);
util.registerTsResolve();
const V: typeof import("./sommaire") = await import(new URL("./sommaire.ts", import.meta.url).href);
const S: typeof import("./store") = await import(new URL("./store.ts", import.meta.url).href);
const K: typeof import("./s3") = await import(new URL("./s3.ts", import.meta.url).href);
const G: typeof import("./deviner") = await import(new URL("./deviner.ts", import.meta.url).href);

const ESSAI = JSON.parse(await readFile(new URL("./fixtures/sommaire-essai.json", import.meta.url), "utf8"));
const essai = () => structuredClone(ESSAI);

function ok<T>(r: import("./sommaire").Resultat<T>): T {
  if (!r.ok) assert.fail(`refusé : ${r.erreurs.join(" | ")}`);
  return r.valeur;
}

const META = { titre: "Charge d'un condensateur", matiere: "pc", chapitre: "pc-rlc", serie: "CD", ordre: "2", consignes: "Regarde d'abord.\n\n  Puis fais le défi.  " };

/** Un faux fichier MP4 (boîte ftyp au début) de `taille` octets. */
function mp4(taille: number, graine = 1): Uint8Array {
  const b = new Uint8Array(taille);
  for (let i = 0; i < taille; i++) b[i] = (i * 31 + graine * 7) & 0xff;
  b.set([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d], 0);
  return b;
}
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

async function dossierTemp(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), "videos-"));
}

/** Envoie un fichier en morceaux comme la page admin. */
async function envoyer(dossier: string, data: Uint8Array, ext: "mp4" | "m4a", s3: import("./s3").ConfigS3 | null = null) {
  const r = await S.commencerEnvoi({ sha256: sha(data), octets: data.byteLength, ext }, dossier);
  if (r.deja) return null;
  for (let n = 0; n < r.morceaux; n++) await S.ajouterMorceau(r.envoi, n, data.subarray(n * r.taille_morceau, (n + 1) * r.taille_morceau), dossier);
  return S.terminerEnvoi(r.envoi, { s3, dossier });
}

/** Un sommaire « bacup-etapes-2 » de 2 étapes en 360p dont les fichiers sont `fichiers`. */
function petitSommaire(f: { v1: Uint8Array; v2: Uint8Array; a1: Uint8Array; a2: Uint8Array | null }) {
  const etape = (n: number, v: Uint8Array, a: Uint8Array | null) => ({
    numero: n,
    id: `e${n}`,
    titre: `Étape ${n}`,
    duree: 5,
    publiee: true,
    video: { version: `aaaaaa${n}`, fichiers: { "360p": { chemin: `video/360p/0${n}_e_x.mp4`, octets: v.byteLength, sha256: sha(v) } } },
    voix: a ? { version: `bbbbbb${n}${a.byteLength}`, pour_video: `aaaaaa${n}`, fichier: { chemin: `voix/0${n}_e_y.m4a`, octets: a.byteLength, sha256: sha(a) } } : null,
  });
  return { format: "bacup-etapes-2", slug: "essai", version: "0123456789abcdef", fps: "30", etapes: [etape(1, f.v1, f.a1), etape(2, f.v2, f.a2)] };
}

// ── Sommaire ────────────────────────────────────────────────────────────────

test("sommaire de l'outil : 7 étapes, 3 tailles, voix calées gardées", () => {
  const s = ok(V.lireSommaire(essai()));
  assert.equal(s.etapes.length, 7);
  assert.deepEqual(s.qualites, ["360p", "480p", "720p"]);
  assert.equal(s.etapes.filter((e) => e.voix).length, 7);
  assert.equal(s.duree, 125.667);
  assert.equal(s.etapes[3].voix?.fichier.sha256, "43ef99b1eabb470134f54d2997c0e4cd66db36872786d8d2ad9d48941bb411c2");
  assert.equal(V.fichiersDuSommaire(s).length, 7 * 4);
});

test("sommaire : seules les tailles envoyées sont gardées", () => {
  const s = ok(V.lireSommaire(essai(), ["360p"]));
  assert.deepEqual(s.qualites, ["360p"]);
  assert.deepEqual(Object.keys(s.etapes[0].video.fichiers), ["360p"]);
  assert.equal(V.fichiersDuSommaire(s).length, 14);
  assert.equal(V.lireSommaire(essai(), ["1080p"]).ok, false);
});

test("sommaire : une voix calée sur une autre image est écartée, pas jouée décalée", () => {
  const b = essai();
  b.etapes[2].voix.pour_video = "ffffffffffff";
  b.etapes[5].voix = null;
  const s = ok(V.lireSommaire(b));
  assert.equal(s.etapes[2].voix, null);
  assert.equal(s.etapes[5].voix, null);
  assert.equal(s.etapes.filter((e) => e.voix).length, 5);
});

test("sommaire : refus clairs (format, empreinte, chemin, étape non publiée, taille absente d'une étape)", () => {
  assert.match((V.lireSommaire({ format: "bacup-etapes-1" }) as { erreurs: string[] }).erreurs[0], /bacup-etapes-2/);
  const b = essai();
  b.etapes[0].video.fichiers["360p"].sha256 = "abc";
  b.etapes[1].video.fichiers["360p"].chemin = "../../etc/passwd";
  b.etapes[2].publiee = false;
  const r = V.lireSommaire(b, ["360p"]);
  assert.equal(r.ok, false);
  const msg = !r.ok ? r.erreurs.join(" | ") : "";
  assert.match(msg, /Étape 1 \(360p\) : empreinte/);
  assert.match(msg, /Étape 2 \(360p\) : chemin/);
  assert.match(msg, /Étape 3 : pas encore publiée/);
  const c = essai();
  delete c.etapes[4].video.fichiers["720p"];
  assert.deepEqual(ok(V.lireSommaire(c)).qualites, ["360p", "480p"]);
  assert.equal(V.lireSommaire(c, ["720p"]).ok, false);
});

test("chemins du dossier publication/ listés pour la page admin", () => {
  const l = V.cheminsDuSommaire(essai());
  assert.equal(l.length, 28);
  assert.ok(l.some((f) => f.chemin === "voix/04_oscillo_59cfe133f647.m4a"));
});

test("différences entre deux versions : image refaite, voix changée", () => {
  const a = ok(V.lireSommaire(essai()));
  const b2 = essai();
  b2.etapes[3].voix.fichier.sha256 = "1".repeat(64);
  b2.etapes[4].video.version = "999999999999";
  b2.etapes[4].voix.pour_video = "999999999999";
  b2.etapes[4].voix.fichier.sha256 = "2".repeat(64);
  const b = ok(V.lireSommaire(b2));
  assert.deepEqual(V.differences(a, b), { image: [5], voix: [4, 5] });
  assert.deepEqual(V.differences(null, a).image.length, 7);
});

// ── Champs ──────────────────────────────────────────────────────────────────

test("champs : chapitre de la bonne matière, consignes sur plusieurs lignes gardées", () => {
  const m = ok(V.lireMeta(META));
  assert.equal(m.ordre, 2);
  assert.equal(m.consignes, "Regarde d'abord.\n\nPuis fais le défi.");
  assert.equal(V.lireMeta({ ...META, matiere: "maths" }).ok, false);
  assert.equal(V.lireMeta({ ...META, serie: "E" }).ok, false);
  assert.equal(V.lireMeta({ ...META, titre: "ab" }).ok, false);
  assert.equal(V.lireMeta({ ...META, consignes: "x".repeat(V.CONSIGNES_MAX + 1) }).ok, false);
  assert.equal(ok(V.lireMeta({ ...META, ordre: "" })).ordre, 1);
});

// ── Formulaire rempli tout seul ─────────────────────────────────────────────

test("formulaire rempli d'après le dossier : chapitre, série, place devinés", () => {
  // Les chapitres écrits par l'outil vidéo sur les notions déjà prêtes.
  const cas: [Record<string, unknown>, string, string, number | null][] = [
    [{ slug: "pc_rlc_n01_dipole_rc", titre: "Le dipôle RC", chapitre: "Circuits RC, RL et RLC", niveau: "Terminale C", numero: "1" }, "pc-rlc", "C", 1],
    [{ slug: "maths_lnexp_n07_fonction_exp", titre: "La fonction exponentielle", chapitre: "Fonctions ln et exp", niveau: "Terminale C et D", numero: "7" }, "logexp", "CD", 7],
    [{ slug: "sn_gen_n12_lire_pedigree", titre: "Lire un pedigree", chapitre: "Génétique", niveau: "Terminale C et D", numero: "12" }, "svt-genetique", "CD", 12],
    [{ slug: "x", titre: "Acides faibles et pH", chapitre: "", niveau: "Terminale D" }, "pc-acides-bases", "D", null],
    [{ slug: "notion_n03_y", titre: "Le pendule simple", niveau: "" }, "pc-oscillations", "CD", 3],
  ];
  for (const [s, chapitre, serie, ordre] of cas) {
    const d = G.deviner(s);
    assert.deepEqual([d.chapitre, d.serie, d.ordre], [chapitre, serie, ordre], String(s.slug));
  }
  // Le sommaire d'essai (« Électricité », titre « Charge d'un condensateur ») : reconnu par le titre.
  const e = G.deviner(essai());
  assert.deepEqual([e.titre, e.matiere, e.chapitre, e.serie], ["Charge d'un condensateur", "pc", "pc-rlc", "CD"]);
  assert.deepEqual(G.deviner({ titre: "Notion sans repère" }).chapitre, null);
});

test("formulaire : ce que l'outil écrit (bloc app) et consignes.txt passent avant les suppositions", () => {
  const s = { ...essai(), app: { chapitre_id: "pc-ondes", serie: "C", ordre: 4, titre_ar: "شحن مكثف", consignes: "Du bloc app." } };
  const d = G.deviner(s, { consignes: "  Du fichier consignes.txt.\n" });
  assert.deepEqual(
    [d.chapitre, d.matiere, d.serie, d.ordre, d.titre_ar, d.consignes, d.devine],
    ["pc-ondes", "pc", "C", 4, "شحن مكثف", "Du fichier consignes.txt.", []],
  );
  assert.equal(G.deviner(s).consignes, "Du bloc app.");
  assert.equal(ok(V.lireSommaire(s)).etapes.length, 7, "le bloc app ne gêne pas la lecture du sommaire");
});

// ── Signature S3 ────────────────────────────────────────────────────────────

test("signature S3 (SigV4) : exemple de la documentation AWS (GET avec Range)", () => {
  const h = K.signerS3({
    method: "GET",
    host: "examplebucket.s3.amazonaws.com",
    path: "/test.txt",
    region: "us-east-1",
    accessKey: "AKIAIOSFODNN7EXAMPLE",
    secretKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    date: "20130524T000000Z",
    payloadSha256: K.SHA256_VIDE,
    headers: { Range: "bytes=0-9" },
  });
  assert.equal(
    h.authorization,
    "AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request, SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41",
  );
});

// ── Envoi et catalogue ──────────────────────────────────────────────────────

test("envoi en morceaux : sha256 contrôlé, fichier déjà reçu pas renvoyé, faux fichier refusé", async () => {
  const d = await dossierTemp();
  const gros = mp4(V.MORCEAU_OCTETS * 2 + 1234);
  const f = await envoyer(d, gros, "mp4");
  assert.equal(f?.ou, "local");
  assert.deepEqual(new Uint8Array(await readFile(S.cheminFichier({ sha256: sha(gros), ext: "mp4" }, d))), gros);
  assert.equal(await envoyer(d, gros, "mp4"), null, "déjà reçu");

  // Empreinte annoncée fausse : refusé, rien n'est rangé.
  const autre = mp4(3000, 2);
  const r = await S.commencerEnvoi({ sha256: "a".repeat(64), octets: autre.byteLength, ext: "m4a" }, d);
  assert.equal(r.deja, false);
  if (!r.deja) {
    await S.ajouterMorceau(r.envoi, 0, autre, d);
    await assert.rejects(S.terminerEnvoi(r.envoi, { dossier: d }), /empreinte différente/);
  }
  const pasMp4 = new Uint8Array(3000).fill(1);
  const r2 = await S.commencerEnvoi({ sha256: sha(pasMp4), octets: 3000, ext: "mp4" }, d);
  if (!r2.deja) await assert.rejects(S.ajouterMorceau(r2.envoi, 0, pasMp4, d), /pas une vidéo/);
  await assert.rejects(S.commencerEnvoi({ sha256: sha(pasMp4), octets: 3000, ext: "mov" }, d), /\.mp4 et \.m4a/);
  await assert.rejects(S.commencerEnvoi({ sha256: sha(pasMp4), octets: V.MAX_OCTETS_FICHIER + 1, ext: "mp4" }, d), /trop lourd/);
  assert.equal(Object.keys((await S.lireCatalogue(d)).fichiers).length, 1);
});

test("vidéo : refusée tant que des fichiers manquent ; nouvelle voix d'une étape = un seul fichier à envoyer", async () => {
  const d = await dossierTemp();
  const f = { v1: mp4(4000, 1), v2: mp4(5000, 2), a1: mp4(1500, 3), a2: null as Uint8Array | null };
  const brut = petitSommaire(f);
  const r0 = await S.creerVideo({ meta: META, etat: "publie", sommaire: brut }, d);
  assert.equal(r0.ok, false);
  assert.match(!r0.ok ? r0.erreurs[0] : "", /3 fichiers de cette vidéo pas encore reçus/);

  for (const [b, ext] of [[f.v1, "mp4"], [f.v2, "mp4"], [f.a1, "m4a"]] as const) await envoyer(d, b, ext);
  const v = ok(await S.creerVideo({ meta: META, etat: "publie", sommaire: brut }, d));
  assert.match(v.id, V.ID_VIDEO);
  assert.equal(v.sommaire.etapes[1].voix, null, "étape 2 : vidéo d'abord, voix plus tard");
  const eleve1 = V.videoEleve(v, V.adresseLocale);
  assert.equal(eleve1.etapes[0].voix?.url, `/api/videos/fichier/${sha(f.a1)}.m4a`);

  // La voix de l'étape 2 arrive : un seul fichier manque.
  const a2 = mp4(1700, 4);
  const brut2 = petitSommaire({ ...f, a2 });
  const s2 = ok(V.lireSommaire(brut2));
  assert.deepEqual((await S.fichiersManquants(V.fichiersDuSommaire(s2), d)).map((x) => x.sha256), [sha(a2)]);
  await envoyer(d, a2, "m4a");
  const v2 = ok(await S.modifierVideo(v.id, { sommaire: brut2 }, d));
  assert.deepEqual(v2.changements, { image: [], voix: [2] });
  assert.equal(v2.titre, META.titre, "champs gardés");
  assert.equal(v2.publie_le, v.publie_le);
  const eleve2 = V.videoEleve(v2, V.adresseLocale);
  assert.notEqual(eleve2.version, eleve1.version);
  assert.deepEqual(eleve2.etapes[0], eleve1.etapes[0], "étape 1 inchangée : rien à retélécharger");

  // Retirer, résumé, supprimer.
  assert.equal(ok(await S.modifierVideo(v.id, { etat: "brouillon" }, d)).etat, "brouillon");
  assert.equal(V.videosPubliees((await S.lireCatalogue(d)).videos).length, 0);
  const r = V.resumeVideo(v2, V.adresseLocale);
  assert.equal(r.etapes, 2);
  assert.equal(r.etapes_voix, 2);
  assert.equal(r.octets["360p"], 4000 + 5000 + 1500 + 1700);
  assert.equal(await S.supprimerVideo(v.id, d), true);
  assert.equal((await S.lireCatalogue(d)).videos.length, 0);
  assert.equal((await readdir(path.join(d, "corbeille"))).length, 1);
  assert.ok(await S.fichierLocal(sha(f.v1), "mp4", d), "les fichiers restent");
});

test("stockage objet : fichier envoyé signé, vérifié, puis plus gardé sur le serveur", async () => {
  const recus = new Map<string, Buffer>();
  const auth: string[] = [];
  const serveur = createServer((req, res) => {
    auth.push(String(req.headers.authorization ?? ""));
    const cle = decodeURIComponent(req.url ?? "");
    if (req.method === "PUT") {
      const parts: Buffer[] = [];
      req.on("data", (c) => parts.push(c));
      req.on("end", () => {
        recus.set(cle, Buffer.concat(parts));
        res.writeHead(200).end();
      });
      return;
    }
    if (req.method === "HEAD") {
      const b = recus.get(cle);
      res.writeHead(b ? 200 : 404, b ? { "content-length": String(b.length) } : {}).end();
      return;
    }
    res.writeHead(405).end();
  });
  await new Promise<void>((r) => serveur.listen(0, "127.0.0.1", r));
  try {
    const port = (serveur.address() as import("node:net").AddressInfo).port;
    const s3 = { endpoint: `http://127.0.0.1:${port}`, bucket: "bacup-videos", region: "auto", accessKey: "AK", secretKey: "SK" };
    const d = await dossierTemp();
    const b = mp4(V.MORCEAU_OCTETS + 10, 9);
    const f = await envoyer(d, b, "mp4", s3);
    assert.equal(f?.ou, "stockage");
    assert.deepEqual(new Uint8Array(recus.get(`/bacup-videos/v/${sha(b)}.mp4`)!), b);
    assert.ok(auth.every((a) => a.startsWith("AWS4-HMAC-SHA256 Credential=AK/")));
    assert.equal(await S.fichierLocal(sha(b), "mp4", d), null, "plus de copie sur le serveur");
    assert.deepEqual(await S.fichiersManquants([{ sha256: sha(b), octets: b.byteLength, ext: "mp4" }], d), []);

    // Fichiers envoyés avant la configuration de R2 : copiés ensuite.
    const local = mp4(2000, 10);
    await envoyer(d, local, "m4a");
    assert.deepEqual(await S.migrerVersStockage(s3, d), { envoyes: 1, restants: 0 });
    assert.ok(recus.has(`/bacup-videos/v/${sha(local)}.m4a`));
    assert.equal((await S.lireCatalogue(d)).fichiers[sha(local)].ou, "stockage");
  } finally {
    serveur.close();
  }
});

// ── Vidéos payantes (lib/videos/acces.ts) ─────────────────────────────────────

const A: typeof import("./acces") = await import(new URL("./acces.ts", import.meta.url).href);

test("adresse signée (SigV4 dans l'adresse) : exemple de la documentation AWS", () => {
  const u = K.presignerS3({
    host: "examplebucket.s3.amazonaws.com",
    path: "/test.txt",
    region: "us-east-1",
    accessKey: "AKIAIOSFODNN7EXAMPLE",
    secretKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    date: "20130524T000000Z",
    expires: 86400,
  });
  assert.ok(u.startsWith("https://examplebucket.s3.amazonaws.com/test.txt?X-Amz-Algorithm=AWS4-HMAC-SHA256&"));
  assert.ok(u.endsWith("&X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404"));
});

test("version de l'appli : 1.0.4 et plus seulement", () => {
  assert.equal(A.versionAuMoins("1.0.4", "1.0.4"), true);
  assert.equal(A.versionAuMoins("1.0.10", "1.0.4"), true);
  assert.equal(A.versionAuMoins("1.1", "1.0.4"), true);
  assert.equal(A.versionAuMoins("1.0.3", "1.0.4"), false);
  assert.equal(A.versionAuMoins(null, "1.0.4"), false);
  assert.equal(A.versionAuMoins("1.0.4-beta", "1.0.4"), false);
});

test("qui reçoit une vidéo payante", () => {
  const base = { payantes: true, gratuite: false, connecte: true, version: "1.0.4", versionMin: "1.0.4" };
  const abonne = { valid: true, client: "app" as const, is_bound_device: true, video_sub_active: true };
  assert.deepEqual(A.decisionVideo({ ...base, payantes: false, session: null }), { ok: true });
  assert.deepEqual(A.decisionVideo({ ...base, gratuite: true, session: null }), { ok: true });
  assert.deepEqual(A.decisionVideo({ ...base, session: abonne }), { ok: true });
  const raison = (p: Partial<typeof base> & { session: typeof abonne | null }) => {
    const d = A.decisionVideo({ ...base, ...p });
    return d.ok ? "ok" : d.raison;
  };
  assert.equal(raison({ connecte: false, session: null }), "connexion");
  assert.equal(raison({ session: null }), "indisponible"); // auth-api muet : refus sans déconnecter
  assert.equal(raison({ session: { ...abonne, valid: false } }), "connexion");
  assert.equal(raison({ version: "1.0.3", session: abonne }), "version");
  // Pas abonné dans l'ancienne appli : « réservée aux abonnés », pas « mets à jour ».
  assert.equal(raison({ version: "1.0.3", session: { ...abonne, video_sub_active: false } }), "abonnement");
  assert.equal(raison({ session: { ...abonne, video_sub_active: false } }), "abonnement");
  assert.equal(raison({ session: { ...abonne, client: "web", is_bound_device: false } as unknown as typeof abonne }), "appareil");
  assert.equal(raison({ session: { ...abonne, is_bound_device: false } }), "appareil");
});

test("jeton des fichiers locaux : valable jusqu'à son heure, pour ce fichier seulement", () => {
  const secret = "s".repeat(32);
  const nom = `${"a".repeat(64)}.mp4`;
  const t0 = 1_800_000_000_000;
  const q = new URLSearchParams(A.jetonLocal(nom, secret, t0, 60));
  assert.equal(A.jetonLocalValide(nom, q.get("exp"), q.get("sig"), secret, t0 + 30_000), true);
  assert.equal(A.jetonLocalValide(nom, q.get("exp"), q.get("sig"), secret, t0 + 61_000), false);
  assert.equal(A.jetonLocalValide(`${"b".repeat(64)}.mp4`, q.get("exp"), q.get("sig"), secret, t0), false);
  assert.equal(A.jetonLocalValide(nom, q.get("exp"), q.get("sig"), "t".repeat(32), t0), false);
  assert.equal(A.jetonLocalValide(nom, null, null, secret, t0), false);
});

test("vidéos d'essai : cochées dans le chapitre, sinon la première pour C et pour D", () => {
  const v = (id: string, chapitre: string, serie: "C" | "D" | "CD", ordre: number, essai?: boolean) =>
    ({ id, chapitre, serie, ordre, titre: id, matiere: "pc", etat: "publie", ...(essai !== undefined ? { essai } : {}) }) as unknown as import("./sommaire").VideoEntree;
  const g = V.videosGratuites([
    v("v000000000001", "pc-rlc", "CD", 2),
    v("v000000000002", "pc-rlc", "C", 1),
    v("v000000000003", "pc-rlc", "D", 3),
    v("v000000000004", "pc-ondes", "CD", 1),
    v("v000000000005", "pc-ondes", "CD", 2, true),
  ]);
  // pc-rlc : rien de coché → la 1re pour C (v2, place 1) et la 1re pour D (v1, C et D, place 2).
  assert.deepEqual([...g].sort(), ["v000000000001", "v000000000002", "v000000000005"]);
});

test("champs : la case « vidéo d'essai » est gardée ; absente, elle ne change rien", () => {
  assert.equal(ok(V.lireMeta({ ...META, essai: true })).essai, true);
  assert.equal("essai" in ok(V.lireMeta(META)), false);
});

test("vidéos payantes allumées par défaut, adresses signées seulement sur demande", () => {
  assert.equal(A.videosPayantes({}), true);
  assert.equal(A.videosPayantes({ VIDEOS_PAYANTES: "on" }), true);
  assert.equal(A.videosPayantes({ VIDEOS_PAYANTES: " OFF " }), false);
  assert.equal(A.adressesSignees({}), false);
  assert.equal(A.adressesSignees({ VIDEOS_ADRESSES_SIGNEES: "on" }), true);
});
