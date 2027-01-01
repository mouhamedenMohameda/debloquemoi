/**
 * Appli sans compte : règles pures (testées par lib/inviteCore.test.ts).
 *
 * L'élève sans compte lit les annales, les corrigés, les cours PDF et fait le
 * Bac blanc du jour. Le compte ne devient obligatoire que pour l'IA. Après
 * quelques exercices ouverts, l'appli lui propose de créer son compte.
 */

/** Nombre d'exercices ouverts après lequel l'appli propose le compte (une fois chacun). */
export const PALIERS_INVITATION = [3, 10] as const;

/** Le compteur vient de passer à `n` : faut-il proposer le compte maintenant ? */
export function doitInviter(n: number): boolean {
  return (PALIERS_INVITATION as readonly number[]).includes(n);
}

/** Compteur relu sur le téléphone : un entier positif, sinon 0. */
export function lireCompteur(brut: string | null | undefined): number {
  const n = Number(brut);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

export type Filiere = "C" | "D";

/** Série gardée sur le téléphone de l'élève sans compte. */
export function lireFiliere(v: unknown): Filiere | null {
  return v === "C" || v === "D" ? v : null;
}

/** Crédits offerts annoncés par le serveur (POST /api/auth/signup/config) : null si l'inscription est fermée ou la réponse inconnue. */
export function creditsAnnonces(r: unknown): number | null {
  if (!r || typeof r !== "object") return null;
  const o = r as { enabled?: unknown; credits?: unknown };
  if (o.enabled !== true) return null;
  return typeof o.credits === "number" && Number.isInteger(o.credits) && o.credits > 0 ? o.credits : null;
}

export type RaisonInvitation = "ia" | "progression" | "video";

/** Texte de l'invitation au compte, selon ce que l'élève voulait faire. */
export function texteInvitation(raison: RaisonInvitation, credits: number | null, ar: boolean): { titre: string; texte: string } {
  const offre =
    credits && credits > 0
      ? ar
        ? ` واحصل على ${credits} أسئلة مجانية للذكاء الاصطناعي`
        : ` et recevoir ${credits} questions IA gratuites`
      : "";
  if (raison === "ia") {
    return ar
      ? { titre: "أنشئ حسابك لتسأل الذكاء الاصطناعي", texte: `الحساب مجاني ويُطلب فقط للذكاء الاصطناعي${credits ? `، مع ${credits} أسئلة مجانية عند التسجيل` : ""}.` }
      : {
          titre: "Crée ton compte pour poser tes questions à l'IA",
          texte: `Le compte est gratuit et ne sert que pour l'IA${credits ? `, avec ${credits} questions offertes à l'inscription` : ""}.`,
        };
  }
  if (raison === "video") {
    return ar
      ? { titre: "أنشئ حسابك أولًا", texte: "هذا الفيديو للمشتركين. أنشئ حسابك المجاني ثم اشترك." }
      : { titre: "Crée d'abord ton compte", texte: "Cette vidéo est réservée aux abonnés. Crée ton compte gratuit, puis abonne-toi." };
  }
  return ar
    ? { titre: "أنشئ حسابك", texte: `أنشئ حسابك لتحفظ تقدّمك${offre}.` }
    : { titre: "Crée ton compte", texte: `Crée ton compte pour garder ta progression${offre}.` };
}
