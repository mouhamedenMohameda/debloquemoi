"use client";

/**
 * Formulaire et liste des vidéos par notion (/admin/videos).
 *
 * L'admin choisit le dossier publication/ que l'outil vidéo a produit
 * (sommaire.json, video/360p…, voix/…). La page lit le sommaire, demande au
 * serveur les fichiers qu'il n'a pas encore (rangés par sha256 : un fichier
 * déjà reçu n'est jamais renvoyé), vérifie leur empreinte dans le navigateur,
 * les envoie en morceaux de 512 Ko, puis enregistre la vidéo avec sa place
 * (matière, chapitre, place dans le chapitre) et les consignes.
 *
 * Nouvelle voix d'une étape, ou image refaite : « Nouvelle version », même
 * dossier. Seuls les fichiers changés partent, et la page dit quelles étapes
 * changent. Rien n'appelle l'IA.
 */
import { useCallback, useEffect, useMemo, useState } from "react";

import { CHAPTERS, COURSE_SUBJECTS, type CourseSubject } from "@/lib/bibliotheque/openCourses";
import {
  cheminsDuSommaire,
  QUALITES,
  type Etat,
  type Qualite,
  type RefFichier,
  type VideoEntree,
} from "@/lib/videos/sommaire";

const champ =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm focus:border-indigo-500 focus:outline-none";
const etiquette = "text-xs font-bold text-slate-700";
const boutonPlein = "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50";
const boutonClair =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50";

type Stockage = { type: "objet"; url: string } | { type: "local"; dossier: string };

type Champs = {
  titre: string;
  titre_ar: string;
  matiere: CourseSubject;
  chapitre: string;
  serie: string;
  ordre: string;
  consignes: string;
  consignes_ar: string;
};

const CHAMPS_VIDES: Champs = { titre: "", titre_ar: "", matiere: "maths", chapitre: "", serie: "CD", ordre: "1", consignes: "", consignes_ar: "" };

/** Le dossier publication/ choisi : son sommaire et ses fichiers par chemin relatif (« video/360p/01_….mp4 »). */
type Dossier = { sommaire: Record<string, unknown>; fichiers: Map<string, File>; dispo: Qualite[] };

function mo(octets: number): string {
  return octets >= 1024 * 1024 ? `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(octets / 1024))} Ko`;
}

function duree(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return m ? `${m} min ${String(r).padStart(2, "0")} s` : `${r} s`;
}

async function erreursDe(r: Response): Promise<string[]> {
  try {
    const j = (await r.json()) as { erreurs?: string[]; error?: string };
    return j.erreurs ?? (j.error ? [j.error] : [`Erreur ${r.status}.`]);
  } catch {
    return [r.status === 413 ? "Refusé par le serveur : trop lourd." : `Erreur ${r.status}.`];
  }
}

class Echec extends Error {
  constructor(readonly erreurs: string[]) {
    super(erreurs.join(" "));
  }
}

async function sha256(file: File): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Lit le dossier choisi : sommaire.json au même niveau que video/ et voix/. */
async function lireDossier(liste: FileList): Promise<Dossier> {
  const tous = [...liste];
  const som = tous.find((f) => f.name === "sommaire.json");
  if (!som) throw new Echec(["Pas de sommaire.json dans ce dossier : choisis le dossier « publication » de la notion."]);
  const racine = (som.webkitRelativePath || som.name).replace(/sommaire\.json$/, "");
  const fichiers = new Map<string, File>();
  for (const f of tous) {
    const rel = f.webkitRelativePath || f.name;
    if (rel.startsWith(racine)) fichiers.set(rel.slice(racine.length), f);
  }
  let sommaire: Record<string, unknown>;
  try {
    sommaire = JSON.parse(await som.text()) as Record<string, unknown>;
  } catch {
    throw new Echec(["sommaire.json illisible."]);
  }
  const chemins = cheminsDuSommaire(sommaire);
  const dispo = QUALITES.filter((q) => {
    const deQ = chemins.filter((c) => c.chemin.startsWith(`video/${q}/`));
    return deQ.length > 0 && deQ.every((c) => fichiers.has(c.chemin));
  });
  return { sommaire, fichiers, dispo };
}

/** Envoie un fichier en morceaux (après avoir vérifié son empreinte). */
async function envoyerFichier(file: File, ref: RefFichier, progres: (fait: number) => void): Promise<void> {
  if (file.size !== ref.octets) throw new Echec([`« ${file.name} » ne pèse pas ce que dit le sommaire : relance decoupage.py.`]);
  if ((await sha256(file)) !== ref.sha256) throw new Echec([`« ${file.name} » ne correspond pas au sommaire (empreinte différente).`]);
  const debut = await fetch("/api/admin/videos/envoi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ref),
  });
  if (!debut.ok) throw new Echec(await erreursDe(debut));
  const d = (await debut.json()) as { deja: boolean; envoi: string; morceaux: number; taille_morceau: number };
  if (d.deja) return;
  for (let n = 0; n < d.morceaux; n++) {
    const part = file.slice(n * d.taille_morceau, Math.min(file.size, (n + 1) * d.taille_morceau));
    let r: Response | null = null;
    for (let essai = 0; essai < 3; essai++) {
      try {
        r = await fetch(`/api/admin/videos/envoi/${d.envoi}?n=${n}`, {
          method: "PUT",
          headers: { "Content-Type": "application/octet-stream" },
          body: part,
        });
        if (r.ok || r.status < 500) break;
      } catch {
        r = null; // réseau coupé : on réessaie
      }
    }
    if (!r) throw new Echec(["Connexion coupée pendant l'envoi : réessaie, les fichiers déjà reçus ne repartiront pas."]);
    if (!r.ok) throw new Echec(await erreursDe(r));
    progres((n + 1) / d.morceaux);
  }
  const fin = await fetch(`/api/admin/videos/envoi/${d.envoi}`, { method: "POST" });
  if (!fin.ok) throw new Echec(await erreursDe(fin));
}

/** Envoie ce qui manque au serveur ; renvoie le nombre de fichiers envoyés. */
async function envoyerDossier(dossier: Dossier, qualites: Qualite[], progres: (texte: string) => void): Promise<number> {
  const r = await fetch("/api/admin/videos/manquants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sommaire: dossier.sommaire, qualites }),
  });
  if (!r.ok) throw new Echec(await erreursDe(r));
  const { fichiers } = (await r.json()) as { fichiers: RefFichier[] };
  const chemins = cheminsDuSommaire(dossier.sommaire);
  const total = fichiers.reduce((s, f) => s + f.octets, 0);
  let fait = 0;
  for (const [i, ref] of fichiers.entries()) {
    const chemin = chemins.find((c) => c.sha256 === ref.sha256)?.chemin;
    const file = chemin ? dossier.fichiers.get(chemin) : undefined;
    if (!file) throw new Echec([`Fichier absent du dossier : ${chemin ?? ref.sha256}.`]);
    await envoyerFichier(file, ref, (p) =>
      progres(`Envoi ${i + 1}/${fichiers.length} · ${Math.round(((fait + p * ref.octets) / Math.max(1, total)) * 100)} %`),
    );
    fait += ref.octets;
  }
  return fichiers.length;
}

function metaDepuis(c: Champs): Record<string, unknown> {
  return { ...c };
}

function champsDepuis(v: VideoEntree): Champs {
  return {
    titre: v.titre,
    titre_ar: v.titre_ar ?? "",
    matiere: v.matiere,
    chapitre: v.chapitre,
    serie: v.serie,
    ordre: String(v.ordre),
    consignes: v.consignes ?? "",
    consignes_ar: v.consignes_ar ?? "",
  };
}

function Erreurs({ liste }: { liste: string[] }) {
  if (!liste.length) return null;
  return (
    <ul className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
      {liste.map((e, i) => (
        <li key={i}>{e}</li>
      ))}
    </ul>
  );
}

/** Sélecteur du dossier publication/ (avec ses sous-dossiers). */
function ChoixDossier({ onChoix, label }: { onChoix: (d: Dossier) => void; label: string }) {
  const [erreurs, setErreurs] = useState<string[]>([]);
  return (
    <div className="space-y-1">
      <span className={etiquette}>{label}</span>
      <input
        type="file"
        multiple
        className="block w-full text-sm"
        // Choix d'un dossier entier, avec video/ et voix/ (Chrome, Safari, Firefox, Edge).
        {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
        onChange={async (e) => {
          setErreurs([]);
          if (!e.target.files?.length) return;
          try {
            onChoix(await lireDossier(e.target.files));
          } catch (err) {
            setErreurs(err instanceof Echec ? err.erreurs : [String(err)]);
          }
        }}
      />
      <Erreurs liste={erreurs} />
    </div>
  );
}

function Qualites({ dispo, choix, setChoix }: { dispo: Qualite[]; choix: Qualite[]; setChoix: (q: Qualite[]) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className={etiquette}>Tailles envoyées</span>
      {QUALITES.map((q) => (
        <label key={q} className={`flex items-center gap-1 ${dispo.includes(q) ? "" : "text-slate-400"}`}>
          <input
            type="checkbox"
            disabled={!dispo.includes(q)}
            checked={choix.includes(q)}
            onChange={(e) => setChoix(e.target.checked ? QUALITES.filter((x) => x === q || choix.includes(x)) : choix.filter((x) => x !== q))}
          />
          {q}
          {!dispo.includes(q) ? " (absente du dossier)" : ""}
        </label>
      ))}
    </div>
  );
}

// ── Formulaire ──────────────────────────────────────────────────────────────

function Formulaire({ edition, onFini, onAnnuler }: { edition: VideoEntree | null; onFini: (m: string) => void; onAnnuler: () => void }) {
  const [c, setC] = useState<Champs>(edition ? champsDepuis(edition) : CHAMPS_VIDES);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [qualites, setQualites] = useState<Qualite[]>([]);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [travail, setTravail] = useState<string | null>(null);
  const chapitres = useMemo(() => CHAPTERS.filter((x) => x.subject === c.matiere), [c.matiere]);
  const set = (k: keyof Champs, v: string) => setC((x) => ({ ...x, [k]: v }));

  function choisir(d: Dossier) {
    setDossier(d);
    setQualites(d.dispo);
    if (!c.titre && typeof d.sommaire.titre === "string") set("titre", d.sommaire.titre);
  }

  async function enregistrer(etat: Etat) {
    setErreurs([]);
    if (!edition && !dossier) return setErreurs(["Choisis le dossier « publication » de la notion."]);
    try {
      let envoyes = 0;
      if (dossier) {
        if (!qualites.length) throw new Echec(["Coche au moins une taille de vidéo."]);
        setTravail("Vérification…");
        envoyes = await envoyerDossier(dossier, qualites, setTravail);
      }
      setTravail("Enregistrement…");
      const corps = { meta: metaDepuis(c), etat, ...(dossier ? { sommaire: dossier.sommaire, qualites } : {}) };
      const r = await fetch(edition ? `/api/admin/videos/${edition.id}` : "/api/admin/videos", {
        method: edition ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      if (!r.ok) throw new Echec(await erreursDe(r));
      const { video } = (await r.json()) as { video: VideoEntree & { changements?: { image: number[]; voix: number[] } } };
      const ch = video.changements;
      const detail = ch
        ? ` Image refaite : ${ch.image.length ? `étapes ${ch.image.join(", ")}` : "aucune"} ; voix changée : ${ch.voix.length ? `étapes ${ch.voix.join(", ")}` : "aucune"}.`
        : "";
      onFini(`« ${video.titre} » ${etat === "publie" ? "publiée" : "enregistrée en brouillon"} (${envoyes} fichier${envoyes > 1 ? "s" : ""} envoyé${envoyes > 1 ? "s" : ""}).${detail}`);
    } catch (e) {
      setErreurs(e instanceof Echec ? e.erreurs : ["Erreur inattendue : réessaie."]);
    } finally {
      setTravail(null);
    }
  }

  const s = dossier?.sommaire;
  const etapes = Array.isArray(s?.etapes) ? (s.etapes as { voix?: unknown }[]) : [];
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-extrabold text-slate-900">{edition ? `Modifier « ${edition.titre} »` : "Nouvelle vidéo"}</h2>

      <ChoixDossier
        onChoix={choisir}
        label={edition ? "Nouvelle version (facultatif) : le dossier « publication » après voix.py ou un nouveau rendu" : "Dossier « publication » de la notion"}
      />
      {dossier ? (
        <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <p>
            {String(s?.titre ?? s?.slug ?? "Notion")} · {etapes.length} étapes · {etapes.filter((e) => e.voix).length} avec voix
            {typeof s?.duree_totale === "number" ? ` · ${duree(s.duree_totale)}` : ""}
          </p>
          <Qualites dispo={dossier.dispo} choix={qualites} setChoix={setQualites} />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className={etiquette}>Titre de la notion</span>
          <input className={champ} value={c.titre} onChange={(e) => set("titre", e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className={etiquette}>Titre en arabe (facultatif)</span>
          <input className={champ} dir="rtl" value={c.titre_ar} onChange={(e) => set("titre_ar", e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className={etiquette}>Matière</span>
          <select className={champ} value={c.matiere} onChange={(e) => setC((x) => ({ ...x, matiere: e.target.value as CourseSubject, chapitre: "" }))}>
            {COURSE_SUBJECTS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label.fr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={etiquette}>Chapitre</span>
          <select className={champ} value={c.chapitre} onChange={(e) => set("chapitre", e.target.value)}>
            <option value="">Choisis…</option>
            {chapitres.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label.fr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={etiquette}>Série</span>
          <select className={champ} value={c.serie} onChange={(e) => set("serie", e.target.value)}>
            <option value="CD">C et D</option>
            <option value="C">C seulement</option>
            <option value="D">D seulement</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className={etiquette}>Place dans le chapitre (1 = en premier)</span>
          <input className={champ} inputMode="numeric" value={c.ordre} onChange={(e) => set("ordre", e.target.value)} />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className={etiquette}>Consignes pour l&apos;élève (affichées au-dessus de la vidéo)</span>
          <textarea className={`${champ} min-h-24`} value={c.consignes} onChange={(e) => set("consignes", e.target.value)} />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className={etiquette}>Consignes en arabe (facultatif)</span>
          <textarea className={`${champ} min-h-20`} dir="rtl" value={c.consignes_ar} onChange={(e) => set("consignes_ar", e.target.value)} />
        </label>
      </div>

      <Erreurs liste={erreurs} />
      {travail ? <p className="text-sm font-semibold text-indigo-700">{travail}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button className={boutonPlein} disabled={!!travail} onClick={() => enregistrer("publie")}>
          {edition ? "Enregistrer et publier" : "Envoyer et publier"}
        </button>
        <button className={boutonClair} disabled={!!travail} onClick={() => enregistrer(edition?.etat === "publie" ? "publie" : "brouillon")}>
          {edition ? "Enregistrer sans changer l'état" : "Envoyer en brouillon"}
        </button>
        <button className={boutonClair} disabled={!!travail} onClick={onAnnuler}>
          Annuler
        </button>
      </div>
    </section>
  );
}

// ── Liste ───────────────────────────────────────────────────────────────────

export function VideosAdmin() {
  const [videos, setVideos] = useState<VideoEntree[] | null>(null);
  const [stockage, setStockage] = useState<Stockage | null>(null);
  const [locaux, setLocaux] = useState(0);
  const [edition, setEdition] = useState<VideoEntree | null | "nouvelle">(null);
  const [message, setMessage] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<string[]>([]);

  const charger = useCallback(async () => {
    const r = await fetch("/api/admin/videos", { cache: "no-store" });
    if (!r.ok) return setErreurs(await erreursDe(r));
    const j = (await r.json()) as { videos: VideoEntree[]; stockage: Stockage; fichiers_sur_le_serveur: number };
    setVideos(j.videos);
    setStockage(j.stockage);
    setLocaux(j.fichiers_sur_le_serveur);
  }, []);
  useEffect(() => {
    void charger();
  }, [charger]);

  async function action(v: VideoEntree, quoi: "publier" | "retirer" | "supprimer") {
    setErreurs([]);
    setMessage(null);
    if (quoi === "supprimer" && !window.confirm(`Supprimer « ${v.titre} » ? Les élèves ne la verront plus.`)) return;
    const r =
      quoi === "supprimer"
        ? await fetch(`/api/admin/videos/${v.id}`, { method: "DELETE" })
        : await fetch(`/api/admin/videos/${v.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ etat: quoi === "publier" ? "publie" : "brouillon" }),
          });
    if (!r.ok) return setErreurs(await erreursDe(r));
    setMessage(quoi === "supprimer" ? "Vidéo supprimée." : quoi === "publier" ? "Vidéo publiée." : "Vidéo retirée : redevenue brouillon.");
    await charger();
  }

  async function migrer() {
    setErreurs([]);
    const r = await fetch("/api/admin/videos/migrer", { method: "POST" });
    if (!r.ok) return setErreurs(await erreursDe(r));
    const j = (await r.json()) as { envoyes: number; restants: number };
    setMessage(`${j.envoyes} fichier(s) copiés vers le stockage, ${j.restants} restant(s).`);
    await charger();
  }

  const libChapitre = (id: string) => CHAPTERS.find((c) => c.id === id)?.label.fr ?? id;

  return (
    <div className="mt-6 space-y-5">
      {stockage?.type === "local" ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Stockage local : les vidéos sont servies par ton serveur ({stockage.dossier}). C&apos;est bien pour un essai ; pour
          beaucoup d&apos;élèves, configure un stockage objet (VIDEOS_S3_… dans .env.local, voir .env.local.example).
        </p>
      ) : stockage ? (
        <p className="text-sm text-slate-600">
          Stockage objet : les élèves téléchargent depuis <code className="text-xs">{stockage.url}</code>, pas depuis ton serveur.
          {locaux > 0 ? (
            <>
              {" "}
              {locaux} fichier(s) encore sur le serveur.{" "}
              <button className="font-semibold text-indigo-600 hover:underline" onClick={migrer}>
                Les copier vers le stockage
              </button>
            </>
          ) : null}
        </p>
      ) : null}

      {message ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p> : null}
      <Erreurs liste={erreurs} />

      {edition ? (
        <Formulaire
          key={edition === "nouvelle" ? "nouvelle" : edition.id}
          edition={edition === "nouvelle" ? null : edition}
          onAnnuler={() => setEdition(null)}
          onFini={async (m) => {
            setEdition(null);
            setMessage(m);
            await charger();
          }}
        />
      ) : (
        <button className={boutonPlein} onClick={() => setEdition("nouvelle")}>
          Nouvelle vidéo
        </button>
      )}

      {videos === null ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : videos.length === 0 ? (
        <p className="text-sm text-slate-500">Aucune vidéo pour l&apos;instant.</p>
      ) : (
        <ul className="space-y-3">
          {videos.map((v) => {
            const s = v.sommaire;
            const avecVoix = s.etapes.filter((e) => e.voix).length;
            const poids = s.etapes.reduce((t, e) => t + (e.video.fichiers[s.qualites[0]]?.octets ?? 0) + (e.voix?.fichier.octets ?? 0), 0);
            return (
              <li key={v.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">{v.titre}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${v.etat === "publie" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                    {v.etat === "publie" ? "Publiée" : "Brouillon"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {libChapitre(v.chapitre)} · place {v.ordre} · série {v.serie === "CD" ? "C et D" : v.serie} · {s.etapes.length} étapes,{" "}
                  {avecVoix === s.etapes.length ? "toutes avec voix" : `${avecVoix} avec voix`} · {duree(s.duree)} · {mo(poids)} en {s.qualites[0]} ·{" "}
                  {s.qualites.join(", ")}
                </p>
                {v.consignes ? <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{v.consignes}</p> : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className={boutonClair} onClick={() => setEdition(v)}>
                    Modifier ou nouvelle version
                  </button>
                  {v.etat === "publie" ? (
                    <button className={boutonClair} onClick={() => action(v, "retirer")}>
                      Retirer
                    </button>
                  ) : (
                    <button className={boutonClair} onClick={() => action(v, "publier")}>
                      Publier
                    </button>
                  )}
                  <button className={`${boutonClair} text-rose-700`} onClick={() => action(v, "supprimer")}>
                    Supprimer
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
