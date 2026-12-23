/**
 * /bac/serie-c/2024/exercice-2 (ou exercice-2-complementaire) — page publique :
 * le sujet officiel en PDF (archive BacUp, sinon maurimath.net) et le corrigé d'un exercice vérifié,
 * formules rendues par KaTeX dans le HTML (lisibles par Google). L'énoncé
 * retapé n'est plus montré (lib/annales-sujets.ts). Sans compte, seul le début
 * du corrigé est envoyé ; la suite est réservée aux élèves connectés.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, FilePdf, LockSimple, SealCheck } from "@phosphor-icons/react/dist/ssr";

import { MathTextStatic } from "@/components/MathTextStatic";
import { PublicPage } from "@/components/PublicPage";
import { pdfRefs } from "@/lib/annales-sujets";
import { anneeSerie } from "@/lib/annales-public";
import type { AnnalesSession } from "@/lib/catalog";
import { extraitCorrige } from "@/lib/corrige-extrait";
import { getSession } from "@/lib/session";
import {
  anneeUrl,
  exerciceSlug,
  exerciceUrl,
  pageMetadata,
  parseSerie,
  serieSlug,
  SESSION_LABEL,
} from "@/lib/seo";

type Props = { params: Promise<{ serie: string; annee: string; exercice: string }> };

async function resolve(params: Props["params"]) {
  const p = await params;
  const f = parseSerie(p.serie);
  if (!f || !/^\d{4}$/.test(p.annee) || !p.exercice.startsWith("exercice-")) return null;
  const annee = Number(p.annee);
  const data = await anneeSerie(f, annee).catch(() => null);
  if (!data) return null;
  for (const s of data.sessions) {
    const e = s.exercises.find((r) => r.available && exerciceSlug(r.exercice_numero, s.session) === p.exercice);
    if (e) return { f, annee, session: s.session as AnnalesSession, e, sessions: data.sessions };
  }
  return null;
}

function titre(f: string, annee: number, session: AnnalesSession, numero: string | number, corrige: boolean) {
  const sess = session === "complementaire" ? " (session complémentaire)" : "";
  return `Bac ${f} ${annee}${sess} Mauritanie – Maths – Exercice ${numero}${corrige ? " corrigé" : ""}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { f, annee, session, e } = r;
  const chap = e.chapitre;
  return pageMetadata({
    title: `${titre(f, annee, session, e.exercice_numero, !!e.correction)} | BacUp`,
    description: `Sujet${e.correction ? " et corrigé détaillé" : ""} de l'exercice ${e.exercice_numero} du bac ${f} ${annee} de maths en Mauritanie${chap ? ` (${chap})` : ""}.`,
    path: exerciceUrl(f, annee, e.exercice_numero, session),
  });
}

export default async function ExercicePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { f, annee, session, e, sessions } = r;
  const eleve = await getSession();
  const corrige = e.correction
    ? eleve
      ? { debut: e.correction, coupe: false }
      : extraitCorrige(e.correction)
    : null;
  const url = exerciceUrl(f, annee, e.exercice_numero, session);
  const { sujets_pdf, corriges_pdf } = await pdfRefs("math", f, annee, session);
  const sujet = sujets_pdf[0] ?? null;
  const corrigePdf = corriges_pdf[0] ?? null;
  // Exercices en ligne de l'année, dans l'ordre du sujet (session normale puis complémentaire).
  const enLigne = sessions.flatMap((s) =>
    s.exercises.filter((x) => x.available).map((x) => ({ x, session: s.session })),
  );
  const rang = enLigne.findIndex(({ x }) => x.id === e.id);
  const precedent = rang > 0 ? enLigne[rang - 1] : null;
  const suivant = rang >= 0 && rang < enLigne.length - 1 ? enLigne[rang + 1] : null;
  const autres = enLigne.filter(({ x }) => x.id !== e.id);
  const nom = (n: string | number, s: AnnalesSession) => `Exercice ${n}${s === "complementaire" ? " (compl.)" : ""}`;

  return (
    <PublicPage
      crumbs={[
        { name: "Accueil", path: "/" },
        { name: "Annales", path: "/bac" },
        { name: `Bac ${f}`, path: `/bac/${serieSlug(f)}` },
        { name: String(annee), path: anneeUrl(f, annee) },
        { name: `Exercice ${e.exercice_numero}`, path: url },
      ]}
    >
      <h1 className="font-display text-2xl font-extrabold md:text-3xl">
        {titre(f, annee, session, e.exercice_numero, !!e.correction)}
      </h1>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>{SESSION_LABEL[session]}</span>
        {e.chapitre && <span>· {e.chapitre}</span>}
      </p>

      <section className="mt-6">
        <h2 className="font-display flex items-center gap-2 text-xl font-extrabold">
          <FilePdf size={20} weight="bold" className="text-brand" />
          Sujet
        </h2>
        {sujet ? (
          <p className="mt-3 text-sm text-muted">
            <a
              href={sujet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pill press bg-[#f6eee3] text-ink"
            >
              <FilePdf size={15} weight="bold" />
              Sujet du bac {f} {annee} en PDF
              {sujet.source !== "BacUp" && <span className="text-[11px] font-normal opacity-60">· {sujet.source}</span>}
            </a>
            {corrigePdf && (
              <a
                href={corrigePdf.url}
                target="_blank"
                rel="noopener"
                className="pill press ms-2 bg-brand-2/15 text-green-800"
              >
                <SealCheck size={15} weight="fill" />
                Corrigé en PDF
              </a>
            )}
            <span className="ms-2">Exercice {e.exercice_numero}.</span>
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">Le sujet en PDF de cette épreuve n&apos;est pas encore répertorié.</p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display flex items-center gap-2 text-xl font-extrabold">
          <SealCheck size={20} weight="fill" className="text-teal-600" />
          Corrigé
        </h2>
        {corrige ? (
          <>
            {corrige.debut && (
              <div className="mt-3 rounded-2xl bg-[#fff8ef] p-4">
                <MathTextStatic copie text={corrige.debut} />
              </div>
            )}
            {corrige.coupe && (
              <div className="surface mt-3 flex flex-col items-center gap-2 p-5 text-center">
                <LockSimple size={24} weight="duotone" className="text-brand" />
                <p className="font-display font-bold">La suite du corrigé est réservée aux élèves inscrits.</p>
                <p className="text-sm text-muted">Le compte est gratuit, avec 10 crédits offerts.</p>
                <div className="mt-1 flex flex-wrap justify-center gap-2">
                  <Link href="/register" className="btn-brand !rounded-full !px-5 !py-2.5 !text-sm">
                    Demander un compte
                  </Link>
                  <Link
                    href="/login"
                    className="press rounded-full px-4 py-2.5 text-sm font-semibold text-muted hover:text-ink"
                  >
                    Se connecter
                  </Link>
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Le corrigé de cet exercice arrive bientôt.</p>
        )}
      </section>

      {(precedent || suivant) && (
        <nav aria-label="Exercice précédent et suivant" className="mt-8 flex items-center justify-between gap-3">
          {precedent ? (
            <Link
              href={exerciceUrl(f, annee, precedent.x.exercice_numero, precedent.session)}
              rel="prev"
              className="surface surface-hover press flex items-center gap-2 px-4 py-3 text-sm font-semibold"
            >
              <ArrowLeft size={16} weight="bold" />
              {nom(precedent.x.exercice_numero, precedent.session)}
            </Link>
          ) : (
            <span />
          )}
          {suivant && (
            <Link
              href={exerciceUrl(f, annee, suivant.x.exercice_numero, suivant.session)}
              rel="next"
              className="surface surface-hover press flex items-center gap-2 px-4 py-3 text-sm font-semibold"
            >
              {nom(suivant.x.exercice_numero, suivant.session)}
              <ArrowRight size={16} weight="bold" />
            </Link>
          )}
        </nav>
      )}

      {autres.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-extrabold">
            Les autres exercices du bac {f} {annee}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {autres.map(({ x, session: s }) => (
              <li key={x.id}>
                <Link href={exerciceUrl(f, annee, x.exercice_numero, s)} className="pill press bg-ink/5 text-ink">
                  {nom(x.exercice_numero, s)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PublicPage>
  );
}
