/**
 * Cache local des annales, propre à chaque appareil (service worker).
 *
 * Il ne touche QUE les annales publiques :
 *  - les listes (/api/bac/annales…) : la copie s'affiche tout de suite, et la
 *    version du serveur est vérifiée ensuite ; sans réseau, la copie suffit ;
 *  - les PDF (/api/bac/annales-…/pdf/…) : téléchargés une fois, puis relus sur
 *    l'appareil, même sans réseau.
 *
 * Pages, comptes, crédits, photos et corrections passent toujours par le
 * réseau : ce fichier ne les intercepte pas. Rien n'est téléchargé d'avance.
 *
 * Pour tout arrêter : remplacer ce fichier par
 *   self.addEventListener("install", () => self.skipWaiting());
 *   self.addEventListener("activate", (e) => e.waitUntil(Promise.all([
 *     caches.keys().then((k) => Promise.all(k.map((n) => caches.delete(n)))),
 *     self.registration.unregister()])));
 */
// v2 : efface les anciennes listes, qui contenaient des corrections en texte.
const LISTES = "bacup-listes-v2";
const PDFS = "bacup-pdf-v1";

/** Place prise au maximum par les PDF : les plus anciens partent d'abord. */
const PDF_TOTAL = 80 * 1024 * 1024;
/** Un gros recueil n'est pas gardé : le lecteur n'en télécharge que des parties. */
const PDF_MAX = 25 * 1024 * 1024;
const LISTES_MAX = 80;

const LISTE = /^\/api\/bac\/annales(?:-maths|-pc|-svt)?$/;
const PDF = /^\/api\/bac\/annales-(?:maths|pc|svt)\/pdf\/[^/]+\.pdf$/;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const nom of await caches.keys()) {
        if (nom.startsWith("bacup-") && nom !== LISTES && nom !== PDFS) await caches.delete(nom);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (LISTE.test(url.pathname)) event.respondWith(liste(event, url));
  else if (PDF.test(url.pathname)) event.respondWith(pdf(event, url));
});

/** Le cache peut être indisponible (navigation privée, disque plein) : on fait alors sans. */
async function ouvrir(nom) {
  try {
    return await caches.open(nom);
  } catch {
    return null;
  }
}

async function liste(event, url) {
  const cache = await ouvrir(LISTES);
  const copie = await cache?.match(url.href);
  // fetch passe par le cache HTTP : moins de 5 minutes, aucun appel ; ensuite,
  // 304 sans corps si rien n'a changé.
  const reseau = fetch(event.request).then(async (res) => {
    if (res.ok && cache) {
      const garde = res.clone();
      event.waitUntil(ranger(cache, url.href, garde).then(() => limiter(cache, LISTES_MAX)));
    }
    return res;
  });
  if (!copie) return reseau;
  event.waitUntil(reseau.catch(() => undefined));
  return copie;
}

async function pdf(event, url) {
  const cache = await ouvrir(PDFS);
  const copie = cache && (await trouver(cache, url));
  const plage = event.request.headers.get("range");
  if (copie) {
    // « ?v= » : l'adresse change avec le fichier, la copie est toujours bonne.
    if (!url.searchParams.has("v")) event.waitUntil(revoir(cache, url, copie.headers.get("etag")));
    return plage ? morceau(copie, plage) : copie;
  }
  const res = await fetch(event.request);
  const taille = Number(res.headers.get("content-length"));
  if (!cache || res.status !== 200 || !taille || taille > PDF_MAX) return res;

  const garde = res.clone();
  event.waitUntil(ranger(cache, url.href, garde).then(() => menage(cache, url)));
  // Sans « Accept-Ranges », le lecteur du navigateur lit ce téléchargement-ci
  // jusqu'au bout au lieu d'en relancer un autre par morceaux.
  const headers = new Headers(res.headers);
  headers.delete("accept-ranges");
  return new Response(res.body, { status: 200, statusText: res.statusText, headers });
}

/** Une seule copie par PDF : elle sert au lien avec version (« ?v= », site) et sans (liens partagés). */
async function trouver(cache, url) {
  const exacte = await cache.match(url.href);
  if (exacte) return exacte;
  const autre = await cache.match(url.href, { ignoreSearch: true });
  const v = url.searchParams.get("v");
  return autre && (!v || autre.headers.get("etag")?.replace(/^W\//, "") === `"${v}"`) ? autre : undefined;
}

async function ranger(cache, cle, res) {
  try {
    await cache.put(cle, res);
  } catch {
    // Téléchargement coupé ou disque plein : rien n'est gardé, l'élève n'est pas gêné.
  }
}

/** PDF sans version : la copie a servi, on vérifie s'il a été remplacé. */
async function revoir(cache, url, etag) {
  try {
    const res = await fetch(url.href, { headers: etag ? { "If-None-Match": etag } : {} });
    if (res.status === 200 && Number(res.headers.get("content-length")) <= PDF_MAX && res.headers.get("etag") !== etag) {
      await ranger(cache, url.href, res);
      await menage(cache, url);
    } else {
      await res.body?.cancel();
    }
  } catch {
    // hors ligne
  }
}

/** Garde la dernière version de chaque PDF, dans la limite de PDF_TOTAL. */
async function menage(cache, url) {
  const cles = await cache.keys();
  const gardees = [];
  for (const cle of cles) {
    const u = new URL(cle.url);
    if (u.pathname === url.pathname && u.href !== url.href) await cache.delete(cle);
    else gardees.push(cle);
  }
  let total = 0;
  for (const cle of gardees.reverse()) {
    const res = await cache.match(cle);
    total += Number(res?.headers.get("content-length")) || 0;
    if (total > PDF_TOTAL) await cache.delete(cle);
  }
}

async function limiter(cache, max) {
  const cles = await cache.keys();
  for (const cle of cles.slice(0, Math.max(0, cles.length - max))) await cache.delete(cle);
}

/** Partie d'un PDF gardé (« bytes=100-199 »). */
async function morceau(res, plage) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(plage);
  if (!m) return res;
  const blob = await res.blob();
  const debut = Number(m[1]);
  const fin = m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
  if (debut >= blob.size || debut > fin) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
  }
  const headers = new Headers(res.headers);
  headers.set("Content-Range", `bytes ${debut}-${fin}/${blob.size}`);
  headers.set("Content-Length", String(fin - debut + 1));
  return new Response(blob.slice(debut, fin + 1), { status: 206, headers });
}
