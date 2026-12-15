/**
 * Progression du « bac blanc du jour » sur le compte de l'élève, partagée
 * entre le site et l'appli.
 *
 * GET /api/bac-blanc/progres → { etats, chapitre }
 * PUT /api/bac-blanc/progres { etats, chapitre? } → { etats, chapitre }
 *   Le serveur fusionne avec ce qu'il a déjà (fusionnerEtats : pour chaque
 *   chapitre, l'état le plus avancé) et renvoie le résultat. Un appareil peut
 *   donc envoyer sa copie locale sans craindre d'effacer le travail fait ailleurs.
 */
import { NextRequest, NextResponse } from "next/server";

import { fusionnerEtats, nettoyerEtats, type Progres } from "@/lib/bac-blanc";
import { ecrireProgres, lireProgres, TAILLE_MAX } from "@/lib/bac-blanc-progres";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const non = () => NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });

// Un seul enregistrement à la fois par compte (lecture, fusion, écriture).
const verrous = new Map<number, Promise<unknown>>();
function enFile<T>(userId: number, f: () => Promise<T>): Promise<T> {
  const avant = verrous.get(userId) ?? Promise.resolve();
  const suite = avant.then(f, f);
  verrous.set(userId, suite);
  suite.finally(() => {
    if (verrous.get(userId) === suite) verrous.delete(userId);
  }).catch(() => {});
  return suite;
}

export async function GET() {
  const session = await getSession();
  if (!session) return non();
  return NextResponse.json(await lireProgres(session.user_id));
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return non();
  const texte = await req.text();
  if (texte.length > TAILLE_MAX) return NextResponse.json({ error: "Progression trop volumineuse." }, { status: 413 });
  let corps: { etats?: unknown; chapitre?: unknown };
  try {
    corps = JSON.parse(texte);
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  const etats = nettoyerEtats(corps?.etats);
  const chapitre = typeof corps?.chapitre === "string" && /^[a-z0-9-]{1,60}$/.test(corps.chapitre) ? corps.chapitre : undefined;
  try {
    const resultat = await enFile(session.user_id, async (): Promise<Progres> => {
      const actuel = await lireProgres(session.user_id);
      const suivant: Progres = {
        etats: fusionnerEtats(nettoyerEtats(actuel.etats), etats),
        chapitre: chapitre ?? actuel.chapitre,
      };
      await ecrireProgres(session.user_id, suivant);
      return suivant;
    });
    return NextResponse.json(resultat);
  } catch (e) {
    console.error("[bac-blanc] enregistrement de la progression impossible :", e);
    return NextResponse.json({ error: "Progression non enregistrée, elle reste sur l'appareil." }, { status: 503 });
  }
}
