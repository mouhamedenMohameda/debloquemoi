// Tests des vidéos par notion : lecture de ce que donne le site, choix de la taille,
// ordre des téléchargements, reprise après coupure, contrôle sha256, nettoyage, lecteur.
//
//   bun run lib/videos.test.ts     (ou: npm test)
//
// lib/fixtures/video-essai.json vient du code du site (src/lib/videos/sommaire.ts)
// appliqué au sommaire de la notion d'essai de l'outil vidéo (7 étapes).

import { base64Octets, sha256Hex } from "./sha256";
import { creerTelechargements, ErreurReseau, type MiniStore, type VideoFs } from "./videoDownloads";
import { FICHIER_LECTEUR, lecteurHtml, lireMessageLecteur, scriptCommande } from "./videoPlayer";
import {
  aTelecharger,
  choisirQualite,
  consignesDe,
  etapePrete,
  fichiersEtape,
  lireListe,
  lireVideo,
  nouveauDebit,
  poidsTotal,
  pourSerie,
  videoLocale,
  videosDuChapitre,
  type Fichier,
} from "./videos";
import FIXTURE from "./fixtures/video-essai.json";

const BASE = "https://bac.radar-mr.com";
const FIX = FIXTURE as unknown as { detail: unknown; liste: unknown };
let passed = 0;
const failures: string[] = [];

function same(name: string, got: unknown, want: unknown): void {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else failures.push(`${name} : attendu ${w}, obtenu ${g}`);
}
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

// ── Ce que donne le site ────────────────────────────────────────────────────

const v = lireVideo(FIX.detail, BASE)!;
same("détail lu", !!v, true);
same("7 étapes", v.etapes.length, 7);
same("3 tailles", v.qualites, ["360p", "480p", "720p"]);
same("voix servie par le site : adresse complète", v.etapes[0].voix?.url.startsWith(`${BASE}/api/videos/fichier/`), true);
same("vidéo sur le stockage objet : https gardé", v.etapes[0].video.fichiers["360p"]?.url.startsWith("https://videos.example.org/v/"), true);
same("consignes", consignesDe(v, true), "Regarde la vidéo jusqu'au bout.\nPuis fais le défi de l'étape 6.");
same("poids 360p voix comprises", poidsTotal(v, "360p"), 1040782 + 734971);

const liste = lireListe(FIX.liste);
same("liste lue", liste.map((x) => [x.id, x.etapes, x.etapes_voix]), [["v0123456789ab", 7, 7]]);
same("liste : poids 360p", liste[0].octets["360p"], 1040782 + 734971);
same("série D voit une vidéo C et D", pourSerie(liste, "D").length, 1);
same("série C seulement : pas pour D", pourSerie([{ ...liste[0], serie: "C" as const }], "D").length, 0);
same("vidéos du chapitre", videosDuChapitre(liste, "pc-rlc").length, 1);

{
  const d = clone(FIX.detail) as { etapes: { video: { fichiers: Record<string, { url: string }> }; voix: { url: string } | null }[] };
  d.etapes[2].video.fichiers["480p"].url = "http://videos.example.org/v/x.mp4";
  same("adresse http refusée : vidéo écartée", lireVideo(d, BASE), null);
  const d2 = clone(FIX.detail) as typeof d;
  d2.etapes[1].video.fichiers["360p"].url = `https://videos.example.org/v/${"0".repeat(64)}.mp4`;
  same("adresse qui n'est pas l'empreinte du fichier : écartée", lireVideo(d2, BASE), null);
  const d3 = clone(FIX.detail) as typeof d;
  d3.etapes[3].voix!.url = "https://ailleurs.example.org/autre.m4a";
  same("voix douteuse : l'étape se joue sans voix", lireVideo(d3, BASE)?.etapes[3].voix, null);
  same("autre format : écarté", lireVideo({ ...(FIX.detail as object), format: "x" }, BASE), null);
  // Vidéos payantes : adresses signées (R2) ou avec jeton (fichiers du site), valables quelques heures.
  const d4 = clone(FIX.detail) as typeof d;
  const f4 = d4.etapes[0].video.fichiers["360p"];
  f4.url = `${f4.url}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=21600&X-Amz-Signature=${"a".repeat(64)}`;
  same("adresse signée acceptée telle quelle", lireVideo(d4, BASE)?.etapes[0].video.fichiers["360p"]?.url, f4.url);
  const d5 = clone(FIX.detail) as typeof d;
  const sha5 = (d5.etapes[0].video.fichiers["360p"] as unknown as { sha256: string }).sha256;
  d5.etapes[0].video.fichiers["360p"].url = `/api/videos/fichier/${sha5}.mp4?exp=1800000000&sig=${"b".repeat(64)}`;
  same("fichier du site avec jeton : préfixé par le site", lireVideo(d5, BASE)?.etapes[0].video.fichiers["360p"]?.url, `${BASE.replace(/\/+$/, "")}/api/videos/fichier/${sha5}.mp4?exp=1800000000&sig=${"b".repeat(64)}`);
  const d6 = clone(FIX.detail) as typeof d;
  d6.etapes[0].video.fichiers["360p"].url = `/api/videos/fichier/${sha5}.mp4?<script>`;
  same("jeton douteux : écarté", lireVideo(d6, BASE), null);
  same("ancien site sans « gratuite » : vidéo ouverte", lireVideo(FIX.detail, BASE)?.gratuite, true);
  same("vidéo payante : gratuite = false", lireVideo({ ...(FIX.detail as object), gratuite: false }, BASE)?.gratuite, false);
  same("chapitre d'une autre matière : écarté", lireListe({ videos: [{ ...(FIX.liste as { videos: object[] }).videos[0], matiere: "maths" }] }).length, 0);
}

// ── Taille selon la connexion ───────────────────────────────────────────────

same("sans mesure : 360p", choisirQualite(v.qualites, "auto", null), "360p");
same("connexion faible : 360p", choisirQualite(v.qualites, "auto", 250), "360p");
same("connexion moyenne : 480p", choisirQualite(v.qualites, "auto", 800), "480p");
same("bonne connexion : 720p", choisirQualite(v.qualites, "auto", 4000), "720p");
same("choix de l'élève", choisirQualite(v.qualites, "720p", 100), "720p");
same("720p absente : la plus proche dessous", choisirQualite(["360p", "480p"], "auto", 4000), "480p");
same("débit glissant", Math.round(nouveauDebit(300, 125_000, 1_000)!), Math.round((600 + 1000) / 3));
same("petit fichier : pas de mesure", nouveauDebit(300, 10_000, 100), 300);

// ── Ordre des téléchargements ───────────────────────────────────────────────

{
  const q = "360p" as const;
  const tout = aTelecharger(v, q, 0, new Set());
  same("14 fichiers en 360p (vidéo puis voix, étape par étape)", tout.map((f) => f.ext).slice(0, 4), ["mp4", "m4a", "mp4", "m4a"]);
  same("14 fichiers", tout.length, 14);
  const depuis3 = aTelecharger(v, q, 3, new Set());
  same("depuis l'étape 4 d'abord", depuis3[0].sha256, v.etapes[3].video.fichiers["360p"]!.sha256);
  const presents = new Set([v.etapes[0].video.fichiers["720p"]!.sha256, v.etapes[0].voix!.sha256]);
  same("étape 1 déjà là en 720p : rien à refaire", aTelecharger(v, q, 0, presents).length, 12);
  same("étape 1 prête (720p)", etapePrete(v.etapes[0], q, presents), true);
  same("la vidéo locale est la 720p", videoLocale(v.etapes[0], q, presents)?.sha256, v.etapes[0].video.fichiers["720p"]!.sha256);
  same("étape 2 pas prête", etapePrete(v.etapes[1], q, presents), false);
  same("fichiers de l'étape", fichiersEtape(v, 1, q).length, 2);
}

// ── SHA-256 et base64 en JavaScript ─────────────────────────────────────────

/** Base64 pour les tests (le sens inverse de base64Octets). */
function enBase64(b: Uint8Array): string {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let s = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    s += A[(n >> 18) & 63] + A[(n >> 12) & 63] + (i + 1 < b.length ? A[(n >> 6) & 63] : "=") + (i + 2 < b.length ? A[n & 63] : "=");
  }
  return s;
}

{
  const txt = (s: string) => new TextEncoder().encode(s);
  // Vecteurs de la norme FIPS 180-2.
  same("sha256 vide", sha256Hex(txt("")), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  same("sha256 abc", sha256Hex(txt("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  same("sha256 56 octets", sha256Hex(txt("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")), "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
  same("sha256 un million de a", sha256Hex(new Uint8Array(1_000_000).fill(0x61)), "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0");
  for (const n of [0, 1, 2, 3, 4, 1000, 300_001]) {
    const b = new Uint8Array(n);
    for (let i = 0; i < n; i++) b[i] = (i * 131 + 7) & 0xff;
    same(`base64 de ${n} octets`, sha256Hex(base64Octets(enBase64(b))), sha256Hex(b));
  }
  same("base64 avec retours à la ligne", Array.from(base64Octets("QUJD\nRA==")), [65, 66, 67, 68]);
}

// ── Téléchargements : reprise, contrôle, nettoyage ──────────────────────────

/** Faux disque et faux réseau : `serveur` donne le contenu de chaque adresse ; `coupures` coupe les N premiers essais à mi-fichier. */
function faux(serveur: Map<string, Uint8Array>, coupures = 0) {
  const disque = new Map<string, Uint8Array>();
  let restantes = coupures;
  const appels: { url: string; reprise: string | null }[] = [];
  const fs: VideoFs = {
    dir: "file:///docs/videos/",
    mkdir: async () => undefined,
    taille: async (u) => disque.get(u)?.byteLength ?? null,
    lister: async (u) => [...disque.keys()].filter((k) => k.startsWith(u)).map((k) => k.slice(u.length)),
    telecharger: async (url, vers, progres, reprise) => {
      appels.push({ url, reprise });
      const corps = serveur.get(url);
      if (!corps) return 404;
      const depuis = reprise ? Number(reprise) : 0;
      if (restantes > 0) {
        restantes--;
        const moitie = depuis + Math.floor((corps.byteLength - depuis) / 2);
        const deja = disque.get(vers) ?? new Uint8Array(0);
        const tout = new Uint8Array(moitie);
        tout.set(deja.subarray(0, Math.min(deja.byteLength, moitie)));
        tout.set(corps.subarray(depuis, moitie), depuis);
        disque.set(vers, tout);
        progres(moitie, corps.byteLength);
        throw new ErreurReseau("coupure", String(moitie));
      }
      const deja = reprise ? (disque.get(vers) ?? new Uint8Array(0)).subarray(0, depuis) : new Uint8Array(0);
      const tout = new Uint8Array(corps.byteLength);
      tout.set(deja);
      tout.set(corps.subarray(deja.byteLength), deja.byteLength);
      disque.set(vers, tout);
      progres(tout.byteLength, tout.byteLength);
      return reprise ? 206 : 200;
    },
    lireBase64: async (u) => enBase64(disque.get(u) ?? new Uint8Array(0)),
    ecrire: async (u, t) => void disque.set(u, new TextEncoder().encode(t)),
    deplacer: async (de, vers) => {
      disque.set(vers, disque.get(de)!);
      disque.delete(de);
    },
    supprimer: async (u) => void disque.delete(u),
  };
  const kv = new Map<string, string>();
  const store: MiniStore = {
    getItem: async (k) => kv.get(k) ?? null,
    setItem: async (k, val) => void kv.set(k, val),
    removeItem: async (k) => void kv.delete(k),
  };
  return { fs, store, disque, appels, kv };
}

function octets(n: number, graine: number): Uint8Array {
  const b = new Uint8Array(n);
  for (let i = 0; i < n; i++) b[i] = (i * 17 + graine) & 0xff;
  return b;
}
function fichier(nom: string, b: Uint8Array, ext: "mp4" | "m4a" = "mp4"): Fichier {
  const sha256 = sha256Hex(b);
  return { url: `https://v.example.org/${nom}/${sha256}.${ext}`, octets: b.byteLength, sha256, ext };
}

await (async () => {
  const a = octets(120_000, 1);
  const b = octets(60_000, 2);
  const fa = fichier("a", a);
  const fb = fichier("b", b, "m4a");
  const serveur = new Map([[fa.url, a], [fb.url, b]]);
  const f = faux(serveur, 2);
  const attentes: number[] = [];
  const t = creerTelechargements({ fs: f.fs, store: f.store, attendre: async (ms) => void attentes.push(ms) });
  await t.demander([fa, fb]);
  await t.fini();
  const e = t.etat();
  same("deux fichiers téléchargés malgré deux coupures", [e.presents.has(fa.sha256), e.presents.has(fb.sha256)], [true, true]);
  same("reprise là où le fichier s'était arrêté", f.appels.slice(0, 3).map((x) => x.reprise), [null, "60000", "90000"]);
  same("attentes entre deux essais", attentes, [1000, 3000]);
  same("fichier rangé sous son empreinte, contenu exact", sha256Hex(f.disque.get(`file:///docs/videos/f/${fa.sha256}.mp4`)!), fa.sha256);
  same("pas de reste .part", [...f.disque.keys()].some((k) => k.endsWith(".part")), false);

  // Un fichier déjà là n'est pas redemandé.
  const n = f.appels.length;
  await t.demander([fa]);
  await t.fini();
  same("déjà là : pas de nouvel appel", f.appels.length, n);

  // Fichier abîmé par le réseau : refusé, jamais gardé.
  const c = octets(70_000, 3);
  const fc = fichier("c", c);
  serveur.set(fc.url, octets(70_000, 4));
  await t.demander([fc]);
  await t.fini();
  same("contenu différent de l'empreinte : pas gardé", t.etat().presents.has(fc.sha256), false);
  same("ni gardé sur le disque", [...f.disque.keys()].some((k) => k.includes(fc.sha256)), false);

  // Plus de réseau du tout : la file attend, sans perdre ce qui est fait.
  const g = faux(serveur, 99);
  const t2 = creerTelechargements({ fs: g.fs, store: g.store, attendre: async () => undefined });
  await t2.demander([fa, fb]);
  await t2.fini();
  same("hors ligne : file bloquée, rien de faux gardé", [t2.etat().bloque, t2.etat().presents.size, t2.etat().restants], [true, 0, 2]);
  same("données de reprise gardées pour plus tard", [...g.kv.keys()].some((k) => k.includes(":reprise:")), true);

  // Après fermeture de l'appli : le dossier est relu.
  const t3 = creerTelechargements({ fs: f.fs, store: f.store });
  await t3.init();
  same("fichiers retrouvés au démarrage", t3.etat().presents.size, 2);
})();

await (async () => {
  // Nettoyage : nouvelle version (voix de l'étape 4 refaite) → seule l'ancienne voix part.
  const f = faux(new Map());
  const t = creerTelechargements({ fs: f.fs, store: f.store });
  const tous = v.etapes.flatMap((e) => [...Object.values(e.video.fichiers), e.voix]).filter((x): x is Fichier => !!x);
  for (const x of tous) f.disque.set(`file:///docs/videos/f/${x.sha256}.${x.ext}`, new Uint8Array(1));
  await t.init();
  await t.garder(v);
  const v2 = clone(v);
  const ancienne = v2.etapes[3].voix!.sha256;
  v2.etapes[3].voix = { ...v2.etapes[3].voix!, sha256: "e".repeat(64) };
  same("nouvelle version : l'ancienne voix seule part", await t.garder(v2), 1);
  same("ancienne voix effacée", t.etat().presents.has(ancienne), false);
  same("le reste reste", t.etat().presents.size, tous.length - 1);
  same("vidéo gardée", await t.gardees(), [v.id]);
  same("détail gardé pour le hors ligne", (await t.detailGarde(v.id))?.etapes[3].voix?.sha256, "e".repeat(64));
  await t.noterPosition(v.id, 4, 12.5);
  same("position gardée", await t.position(v.id), { etape: 4, t: 12.5 });
  same("supprimer du téléphone", await t.oublier(v.id), tous.length - 1);
  same("plus rien", [t.etat().presents.size, (await t.gardees()).length, await t.position(v.id)], [0, 0, null]);
  await t.noterPosition(v.id, 2, 7, { avance: 0.4 });
  same("avance gardée", await t.position(v.id), { etape: 2, t: 7, avance: 0.4 });
  await t.noterPosition(v.id, 0, 0, { avance: 1, vue: true });
  same("positions de plusieurs vidéos", await t.positions([v.id, "vinconnue0000"]), { [v.id]: { etape: 0, t: 0, avance: 1, vue: true } });
  await t.oublier(v.id);
  same("retirée du téléphone : reste « vue »", await t.position(v.id), { etape: 0, t: 0, avance: 1, vue: true });
})();

// ── Lecteur ────────────────────────────────────────────────────────────────

{
  const html = lecteurHtml("Chargement de l'étape {n}… </script><b>");
  same("texte d'attente sans fin de script possible", html.includes("</script><b>"), false);
  same("une seule balise de script", html.split("<script>").length, 2);
  const s = scriptCommande({ cmd: "liste", etapes: [{ video: "f/" + "a".repeat(64) + ".mp4", voix: null, duree: 3 }] });
  same("commande sans <", s.includes("<"), false);
  same("noms de fichiers du lecteur", [FICHIER_LECTEUR.test("f/" + "a".repeat(64) + ".m4a"), FICHIER_LECTEUR.test("../x.mp4")], [true, false]);
  same("message d'état", lireMessageLecteur(JSON.stringify({ type: "etat", etape: 2, t: 1.5, lecture: true, attente: false }))?.type, "etat");
  same("message étranger", lireMessageLecteur("{\"type\":\"autre\"}"), null);
  same("message illisible", lireMessageLecteur("xx"), null);
}

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`videos : ${failures.length} échec(s), ${passed} réussi(s)`);
  process.exit(1);
}
console.log(`videos : ${passed} vérifications réussies`);
