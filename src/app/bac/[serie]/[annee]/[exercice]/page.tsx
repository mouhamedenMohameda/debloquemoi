/**
 * /bac/serie-c/2024/exercice-2 (ou exercice-2-complementaire) — page publique :
 * l'énoncé et le corrigé d'un exercice vérifié, formules rendues par KaTeX
 * dans le HTML (lisibles par Google).
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SealCheck, TextAa } from "@phosphor-icons/react/dist/ssr";

import { MathText } from "@/components/MathText";
import { PublicPage } from "@/components/PublicPage";
import { anneeSerie } from "@/lib/annales-public";
import type { AnnalesSession } from "@/lib/catalog";
import {
  anneeUrl,
  chapitresDe,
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
  const chap = chapitresDe(e.chapitre).map((c) => c.label).join(", ") || e.chapitre;
  return pageMetadata({
    title: `${titre(f, annee, session, e.exercice_numero, !!e.correction)} | BacUp`,
    description: `Énoncé${e.correction ? " et corrigé détaillé" : ""} de l'exercice ${e.exercice_numero} du bac ${f} ${annee} de maths en Mauritanie${chap ? ` (${chap})` : ""}.`,
    path: exerciceUrl(f, annee, e.exercice_numero, session),
  });
}

export default async function ExercicePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { f, annee, session, e, sessions } = r;
  const chapitres = chapitresDe(e.chapitre);
  const url = exerciceUrl(f, annee, e.exercice_numero, session);
  const autres = sessions.flatMap((s) =>
    s.exercises
      .filter((x) => x.available && x.id !== e.id)
      .map((x) => ({ x, session: s.session })),
  );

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
        {chapitres.map((c) => (
          <Link key={c.slug} href={`/chapitres/${c.slug}`} className="pill press bg-brand/10 text-brand">
            {c.label}
          </Link>
        ))}
        {chapitres.length === 0 && e.chapitre && <span>· {e.chapitre}</span>}
      </p>

      <section className="mt-6">
        <h2 className="font-display flex items-center gap-2 text-xl font-extrabold">
          <TextAa size={20} weight="bold" className="text-brand" />
          Énoncé
        </h2>
        <div className="mt-3 rounded-2xl bg-[#fff8ef] p-4">
          <MathText copie text={e.enonce ?? ""} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display flex items-center gap-2 text-xl font-extrabold">
          <SealCheck size={20} weight="fill" className="text-teal-600" />
          Corrigé
        </h2>
        {e.correction ? (
          <div className="mt-3 rounded-2xl bg-[#fff8ef] p-4">
            <MathText copie text={e.correction} />
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">Le corrigé de cet exercice arrive bientôt.</p>
        )}
      </section>

      {autres.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-extrabold">
            Les autres exercices du bac {f} {annee}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {autres.map(({ x, session: s }) => (
              <li key={x.id}>
                <Link href={exerciceUrl(f, annee, x.exercice_numero, s)} className="pill press bg-ink/5 text-ink">
                  Exercice {x.exercice_numero}
                  {s === "complementaire" ? " (compl.)" : ""}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PublicPage>
  );
}
