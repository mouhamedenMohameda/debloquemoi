/**
 * Envoi des fichiers vidéo vers un stockage objet compatible S3 (Cloudflare R2
 * conseillé : la sortie vers les élèves n'est pas facturée), avec la signature
 * AWS « Signature Version 4 » calculée ici, sans SDK.
 *
 * Seulement deux opérations : PUT d'un objet (le serveur l'envoie après avoir
 * contrôlé son sha256) et HEAD (vérifier qu'il est bien là, avec son poids).
 * Les élèves lisent les fichiers par l'adresse publique du compartiment
 * (VIDEOS_URL_PUBLIQUE), pas par le serveur du site.
 *
 * Ce module n'importe que node:crypto : les tests le chargent avec `node`.
 */
import { createHash, createHmac } from "node:crypto";

export type ConfigS3 = {
  /** https://<compte>.r2.cloudflarestorage.com (R2) ou l'adresse S3 du fournisseur. */
  endpoint: string;
  bucket: string;
  region: string;
  accessKey: string;
  secretKey: string;
};

export const SHA256_VIDE = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

const sha256Hex = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");
const hmac = (key: string | Buffer, data: string) => createHmac("sha256", key).update(data).digest();

/** Encodage des chemins exigé par S3 (RFC 3986, « / » gardé). */
function encoderChemin(p: string): string {
  return p
    .split("/")
    .map((s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`))
    .join("/");
}

/**
 * En-têtes signés d'une requête S3 (Authorization compris).
 * `date` : « 20130524T000000Z ». `payloadSha256` : sha256 du corps (vide : SHA256_VIDE).
 */
export function signerS3(req: {
  method: string;
  host: string;
  path: string;
  region: string;
  accessKey: string;
  secretKey: string;
  date: string;
  payloadSha256: string;
  headers?: Record<string, string>;
}): Record<string, string> {
  const jour = req.date.slice(0, 8);
  const headers: Record<string, string> = {
    host: req.host,
    "x-amz-content-sha256": req.payloadSha256,
    "x-amz-date": req.date,
  };
  for (const [k, v] of Object.entries(req.headers ?? {})) headers[k.toLowerCase()] = v.trim().replace(/\s+/g, " ");
  const noms = Object.keys(headers).sort();
  const canonique = [
    req.method,
    encoderChemin(req.path),
    "",
    ...noms.map((n) => `${n}:${headers[n]}`),
    "",
    noms.join(";"),
    req.payloadSha256,
  ].join("\n");
  const portee = `${jour}/${req.region}/s3/aws4_request`;
  const aSigner = ["AWS4-HMAC-SHA256", req.date, portee, sha256Hex(canonique)].join("\n");
  const cle = hmac(hmac(hmac(hmac(`AWS4${req.secretKey}`, jour), req.region), "s3"), "aws4_request");
  const signature = createHmac("sha256", cle).update(aSigner).digest("hex");
  return {
    ...headers,
    authorization: `AWS4-HMAC-SHA256 Credential=${req.accessKey}/${portee}, SignedHeaders=${noms.join(";")}, Signature=${signature}`,
  };
}

function dateAmz(now: Date): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function cible(c: ConfigS3, cle: string): { url: string; host: string; path: string } {
  const base = new URL(c.endpoint);
  // Adresse « chemin » (https://hote/compartiment/cle) : marche chez R2, B2 et S3.
  const path = `${base.pathname.replace(/\/+$/, "")}/${c.bucket}/${cle}`;
  return { url: `${base.origin}${encoderChemin(path)}`, host: base.host, path };
}

/** Envoie un objet. Lève une erreur si le stockage refuse. */
export async function envoyerObjet(
  c: ConfigS3,
  cle: string,
  corps: Uint8Array,
  opts: { sha256: string; type: string; cache: string },
  now = new Date(),
): Promise<void> {
  const t = cible(c, cle);
  const headers = signerS3({
    method: "PUT",
    host: t.host,
    path: t.path,
    region: c.region,
    accessKey: c.accessKey,
    secretKey: c.secretKey,
    date: dateAmz(now),
    payloadSha256: opts.sha256,
    headers: { "content-type": opts.type, "cache-control": opts.cache, "content-length": String(corps.byteLength) },
  });
  delete headers.host;
  const r = await fetch(t.url, { method: "PUT", headers, body: corps as Uint8Array<ArrayBuffer>, signal: AbortSignal.timeout(120_000) });
  if (!r.ok) {
    const detail = (await r.text().catch(() => "")).slice(0, 300);
    throw new Error(`Stockage : envoi refusé (HTTP ${r.status}) ${detail}`);
  }
}

/** Poids de l'objet s'il existe, sinon null. */
export async function poidsObjet(c: ConfigS3, cle: string, now = new Date()): Promise<number | null> {
  const t = cible(c, cle);
  const headers = signerS3({
    method: "HEAD",
    host: t.host,
    path: t.path,
    region: c.region,
    accessKey: c.accessKey,
    secretKey: c.secretKey,
    date: dateAmz(now),
    payloadSha256: SHA256_VIDE,
  });
  delete headers.host;
  const r = await fetch(t.url, { method: "HEAD", headers, signal: AbortSignal.timeout(30_000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Stockage : vérification refusée (HTTP ${r.status}).`);
  const n = Number(r.headers.get("content-length"));
  return Number.isFinite(n) ? n : null;
}


/**
 * Adresse de lecture signée (SigV4 dans l'adresse, « presigned URL »), valable
 * `expires` secondes. Le compartiment peut alors rester privé : seul qui a
 * l'adresse, pendant sa durée, lit le fichier.
 */
export function presignerS3(req: {
  host: string;
  path: string;
  region: string;
  accessKey: string;
  secretKey: string;
  date: string;
  expires: number;
}): string {
  const jour = req.date.slice(0, 8);
  const portee = `${jour}/${req.region}/s3/aws4_request`;
  const params: [string, string][] = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${req.accessKey}/${portee}`],
    ["X-Amz-Date", req.date],
    ["X-Amz-Expires", String(req.expires)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  const enc = (v: string) => encodeURIComponent(v).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const query = params
    .map(([k, v]) => [enc(k), enc(v)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const canonique = ["GET", encoderChemin(req.path), query, `host:${req.host}`, "", "host", "UNSIGNED-PAYLOAD"].join("\n");
  const aSigner = ["AWS4-HMAC-SHA256", req.date, portee, sha256Hex(canonique)].join("\n");
  const cle = hmac(hmac(hmac(hmac(`AWS4${req.secretKey}`, jour), req.region), "s3"), "aws4_request");
  const signature = createHmac("sha256", cle).update(aSigner).digest("hex");
  return `https://${req.host}${encoderChemin(req.path)}?${query}&X-Amz-Signature=${signature}`;
}

/** Adresse signée d'un objet du compartiment, valable `secondes`. */
export function adresseSignee(c: ConfigS3, cle: string, secondes: number, now = new Date()): string {
  const t = cible(c, cle);
  return presignerS3({
    host: t.host,
    path: t.path,
    region: c.region,
    accessKey: c.accessKey,
    secretKey: c.secretKey,
    date: dateAmz(now),
    expires: secondes,
  });
}
