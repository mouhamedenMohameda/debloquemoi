/**
 * Créer, modifier, publier, retirer et supprimer un ajout de l'admin.
 *
 * Appelé par les routes /api/admin/bibliotheque ; sans « server-only » pour que
 * les tests l'utilisent sur un dossier temporaire. Les noms des PDF de
 * l'archive des annales (rag-service) sont passés par `nomsPris`, pour que le
 * nom donné à une annale ajoutée ne cache jamais un PDF déjà en ligne.
 */
import { randomBytes } from "node:crypto";

import {
  fichiersDe,
  fichiersManquants,
  ID_ENTREE,
  ID_FICHIER,
  lireMeta,
  nomAnnale,
  nomAnnaleLibre,
  nomsAnnalesPris,
  type Ajout,
  type AnnaleAjout,
  type Catalogue,
  type Etat,
  type FichierAjout,
  type FichierAnnale,
  type MetaAnnale,
  type Resultat,
} from "./ajouts";
import { archiverEntree, dossierBibliotheque, fichiersUtilises, modifierCatalogue, statPdf } from "./ajouts-store";

export type Options = {
  dossier?: string;
  now?: Date;
  /** Noms déjà en ligne pour cette matière et cette série (archive, corrigés BacUp). */
  nomsPris?: (m: MetaAnnale) => Promise<Set<string>>;
};

type Emplacement = "fichier" | "sujet" | "corrige";
/** Fichiers envoyés avec le formulaire : un identifiant (nouveau PDF), null (retirer), absent (garder). */
export type FichiersDemandes = Partial<Record<Emplacement, string | null>>;

export type Demande = { meta: unknown; etat?: unknown; fichiers?: FichiersDemandes };

const EMPLACEMENTS: Record<Ajout["type"], Emplacement[]> = {
  cours: ["fichier"],
  olympiade: ["sujet", "corrige"],
  annale: ["sujet", "corrige"],
};

class Refus extends Error {
  readonly erreurs: string[];
  constructor(erreurs: string[]) {
    super(erreurs.join(" "));
    this.erreurs = erreurs;
  }
}

function etatDe(v: unknown, defaut: Etat): Etat {
  return v === "publie" || v === "brouillon" ? v : defaut;
}

/** Le PDF `id` vient d'être envoyé : il existe et n'appartient à aucun ajout. */
async function fichierNeuf(id: string, nomOrigine: string | undefined, c: Catalogue, dossier: string): Promise<FichierAjout> {
  if (!ID_FICHIER.test(id)) throw new Refus(["Fichier inconnu : renvoie le PDF."]);
  if (fichiersUtilises(c).has(id)) throw new Refus(["Ce PDF est déjà attaché à un autre ajout."]);
  const st = await statPdf(id, dossier);
  if (!st) throw new Refus(["Fichier introuvable sur le serveur : renvoie le PDF."]);
  return { id, octets: st.octets, nom: nomOrigine ?? `${id}.pdf` };
}

/** Le nom public d'un PDF d'annale vaut-il encore pour ces champs (même matière, série, année, session, mention) ? */
function nomEncoreBon(m: MetaAnnale, kind: "sujet" | "corrige", nom: string | undefined): boolean {
  if (!nom) return false;
  for (let n = 1; n <= 9; n++) if (nomAnnale(m, kind, n) === nom) return true;
  return false;
}

/** Donne à chaque PDF d'une annale publiée son nom canonique (gardé s'il vaut encore). */
async function nommer(e: AnnaleAjout, c: Catalogue, opts: Options): Promise<void> {
  const aNommer = (["sujet", "corrige"] as const).filter((k) => e[k] && !nomEncoreBon(e, k, e[k]!.public));
  if (aNommer.length === 0) return;
  let pris: Set<string>;
  try {
    pris = opts.nomsPris ? await opts.nomsPris(e) : new Set();
  } catch {
    throw new Refus(["La liste des annales ne répond pas : réessaie dans un instant."]);
  }
  for (const n of nomsAnnalesPris(c.entrees, e.id)) pris.add(n);
  for (const k of aNommer) {
    const nom = nomAnnaleLibre(e, k, pris);
    if (!nom) throw new Refus([`Déjà neuf PDF « ${k} » pour cette épreuve : supprime-en un d'abord.`]);
    e[k] = { ...(e[k] as FichierAnnale), public: nom };
    pris.add(nom);
  }
}

function horodatage(now: Date): string {
  return now.toISOString();
}

async function appliquer(
  avant: Ajout | null,
  d: Demande,
  c: Catalogue,
  opts: Options,
  dossier: string,
  nomsOrigine: Partial<Record<Emplacement, string>>,
): Promise<{ entree: Ajout; aJeter: FichierAjout[] }> {
  const now = opts.now ?? new Date();
  const lu = lireMeta(d.meta, now);
  if (!lu.ok) throw new Refus(lu.erreurs);
  const meta = lu.valeur;
  if (avant && avant.type !== meta.type) throw new Refus(["Le type d'un ajout ne change pas : crée-en un nouveau."]);

  const etat = etatDe(d.etat, avant?.etat ?? "brouillon");
  const fichiersAvant = (avant ?? {}) as Partial<Record<Emplacement, FichierAnnale>>;
  const fichiers: Partial<Record<Emplacement, FichierAnnale>> = {};
  const aJeter: FichierAjout[] = [];
  const demandes = d.fichiers ?? {};
  for (const k of EMPLACEMENTS[meta.type]) {
    const v = demandes[k];
    const ancien = fichiersAvant[k];
    if (v === undefined) {
      if (ancien) fichiers[k] = ancien;
    } else if (v === null) {
      if (ancien) aJeter.push(ancien);
    } else if (ancien && v === ancien.id) {
      fichiers[k] = ancien;
    } else {
      const neuf = await fichierNeuf(v, nomsOrigine[k], c, dossier);
      // Un PDF d'annale remplacé garde son nom public : l'adresse ne change pas, sa version si.
      fichiers[k] = ancien?.public ? { ...neuf, public: ancien.public } : neuf;
      if (ancien) aJeter.push(ancien);
    }
  }
  const manque = fichiersManquants({ type: meta.type, ...fichiers });
  if (manque.length) throw new Refus(manque);

  const entree = {
    ...meta,
    ...fichiers,
    id: avant?.id ?? `a${randomBytes(6).toString("hex")}`,
    etat,
    cree_le: avant?.cree_le ?? horodatage(now),
    modifie_le: horodatage(now),
    ...(etat === "publie" ? { publie_le: avant?.etat === "publie" && avant.publie_le ? avant.publie_le : horodatage(now) } : {}),
  } as Ajout;
  if (entree.type === "annale" && entree.etat === "publie") await nommer(entree, c, opts);
  return { entree, aJeter };
}

function enResultat<T>(p: Promise<T>): Promise<Resultat<T>> {
  return p.then(
    (valeur) => ({ ok: true as const, valeur }),
    (e) => {
      if (e instanceof Refus) return { ok: false as const, erreurs: e.erreurs };
      throw e;
    },
  );
}

/** Les noms d'origine des PDF, montrés dans l'admin (« cours-genetique-v2.pdf »). */
export type NomsOrigine = Partial<Record<Emplacement, string>>;

export function creerAjout(d: Demande, opts: Options = {}, noms: NomsOrigine = {}): Promise<Resultat<Ajout>> {
  const dossier = opts.dossier ?? dossierBibliotheque();
  return enResultat(
    modifierCatalogue(async (c) => {
      const { entree } = await appliquer(null, d, c, opts, dossier, noms);
      c.entrees.push(entree);
      return { catalogue: c, resultat: entree };
    }, dossier),
  );
}

export function modifierAjout(id: string, d: Demande, opts: Options = {}, noms: NomsOrigine = {}): Promise<Resultat<Ajout>> {
  const dossier = opts.dossier ?? dossierBibliotheque();
  return enResultat(
    modifierCatalogue(async (c) => {
      const i = ID_ENTREE.test(id) ? c.entrees.findIndex((e) => e.id === id) : -1;
      if (i < 0) throw new Refus(["Ajout introuvable."]);
      const { entree, aJeter } = await appliquer(c.entrees[i], d, c, opts, dossier, noms);
      c.entrees[i] = entree;
      return { catalogue: c, resultat: entree, aJeter };
    }, dossier),
  );
}

/** Publier ou retirer (repasser en brouillon) sans toucher au reste. */
export function changerEtat(id: string, etat: Etat, opts: Options = {}): Promise<Resultat<Ajout>> {
  const dossier = opts.dossier ?? dossierBibliotheque();
  return enResultat(
    modifierCatalogue(async (c) => {
      const i = ID_ENTREE.test(id) ? c.entrees.findIndex((e) => e.id === id) : -1;
      if (i < 0) throw new Refus(["Ajout introuvable."]);
      const now = opts.now ?? new Date();
      const e = { ...c.entrees[i], etat, modifie_le: horodatage(now) } as Ajout;
      if (etat === "publie" && c.entrees[i].etat !== "publie") e.publie_le = horodatage(now);
      if (e.type === "annale" && etat === "publie") await nommer(e, c, opts);
      c.entrees[i] = e;
      return { catalogue: c, resultat: e };
    }, dossier),
  );
}

/** Supprime un ajout : l'entrée et ses PDF partent à la corbeille (récupérables à la main). */
export function supprimerAjout(id: string, opts: Options = {}): Promise<Resultat<Ajout>> {
  const dossier = opts.dossier ?? dossierBibliotheque();
  return enResultat(
    modifierCatalogue(async (c) => {
      const i = ID_ENTREE.test(id) ? c.entrees.findIndex((e) => e.id === id) : -1;
      if (i < 0) throw new Refus(["Ajout introuvable."]);
      const [e] = c.entrees.splice(i, 1);
      await archiverEntree(e, dossier);
      return { catalogue: c, resultat: e, aJeter: fichiersDe(e) };
    }, dossier),
  );
}
