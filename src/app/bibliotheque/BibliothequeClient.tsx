"use client";

/**
 * Bibliothèque BacUp : même contenu et même rangement que l'onglet
 * Bibliothèque de l'appli (app/(tabs)/library.tsx, branche mobile).
 *
 *   « Bac C/D », « Cours » ou « Olympiades », puis un chapitre ou un concours ;
 *   chaque fiche ouvre un PDF dans un nouvel onglet du navigateur.
 *
 * Chaque fiche est un lien crédité vers sa source ; seuls les cours BacUp sont
 * servis par ce site (public/static/cours), avec les cours et les sujets
 * d'olympiades publiés depuis l'admin (`ajouts`, /admin/bibliotheque), placés
 * en tête de leur chapitre ou de leur année.
 */
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import {
  ArrowSquareOut,
  BookOpenText,
  Books,
  FilePdf,
  GraduationCap,
  MagnifyingGlass,
  SealCheck,
  Trophy,
  WifiHigh,
  X,
} from "@phosphor-icons/react";

import { useTranslation } from "@/components/LanguageProvider";
import type { AjoutsPublics } from "@/lib/bibliotheque/ajouts";
import {
  BAC_PAPERS,
  bacPapersFor,
  BACUP_COURSES_BASE,
  CHAPTERS,
  chaptersWithCourses,
  COMPETITIONS,
  COURSE_SUBJECTS,
  coursesFor,
  coursesOfSubject,
  fileLabel,
  formatLine,
  isHeavy,
  LICENCE_URL,
  OLYMPIAD_PAPERS,
  OPEN_COURSES,
  paperFileCount,
  papersFor,
  resourcesFor,
  searchCourses,
  searchLibrary,
  searchPapers,
  TRACK_LABEL,
  type ChapterId,
  type CompetitionId,
  type CourseSubject,
  type LibraryResource,
  type LibraryTrack,
  type OlympiadPaper,
  type OpenCourse,
} from "@/lib/bibliotheque/library";

type Loc = "fr" | "ar";
type Tab = LibraryTrack | "cours";

const TABS = [
  { id: "bac", label: TRACK_LABEL.bac, icon: GraduationCap },
  { id: "cours", label: { fr: "Cours", ar: "دروس" }, icon: BookOpenText },
  { id: "olympiades", label: TRACK_LABEL.olympiades, icon: Trophy },
] as const satisfies readonly { id: Tab; label: Record<Loc, string>; icon: unknown }[];

/** Un groupe de fiches sous un même titre (année, chapitre…). */
type Group<T> = { label: string; items: T[] };

function groupBy<T>(items: T[], labelOf: (item: T) => string): Group<T>[] {
  const out: Group<T>[] = [];
  for (const item of items) {
    const label = labelOf(item);
    const last = out[out.length - 1];
    if (last?.label === label) last.items.push(item);
    else out.push({ label, items: [item] });
  }
  return out;
}

/** Les cours BacUp sont sur ce site : lien relatif, valable aussi en local. */
function courseHref(url: string): string {
  return url.startsWith(BACUP_COURSES_BASE) ? `/static/cours/${url.slice(BACUP_COURSES_BASE.length)}` : url;
}

export function BibliothequeClient({
  filiere,
  ajouts = { cours: [], olympiades: [] },
}: {
  filiere: "C" | "D" | null;
  ajouts?: AjoutsPublics;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";

  const [tab, setTab] = useState<Tab>("bac");
  const [subject, setSubject] = useState<CourseSubject>("maths");
  const [chapter, setChapter] = useState<ChapterId | null>(null);
  const [competition, setCompetition] = useState<CompetitionId>("mauritanie");
  const [query, setQuery] = useState("");
  // La liste se met à jour juste après la frappe : la saisie reste fluide.
  const shown = useDeferredValue(query);
  const searching = shown.trim().length > 0;

  // Les ajouts de l'admin d'abord : à chapitre (ou année) égal, l'ordre de la liste décide.
  const allCourses = useMemo(() => [...ajouts.cours, ...OPEN_COURSES], [ajouts.cours]);
  const olympiadPapers = useMemo(() => [...ajouts.olympiades, ...OLYMPIAD_PAPERS], [ajouts.olympiades]);
  const subjectCourses = useMemo(() => coursesOfSubject(subject, allCourses), [subject, allCourses]);
  const chapters = useMemo(() => {
    const ids = chaptersWithCourses(subjectCourses, subject);
    return CHAPTERS.filter((c) => ids.includes(c.id));
  }, [subjectCourses, subject]);
  const bacPapers = useMemo(() => bacPapersFor(filiere), [filiere]);

  const resources = useMemo(() => {
    if (searching) return searchLibrary(shown);
    return tab === "bac" ? resourcesFor("bac", { filiere }) : [];
  }, [searching, shown, tab, filiere]);

  const paperGroups = useMemo(() => {
    if (searching) {
      return groupBy(searchPapers(shown, [...BAC_PAPERS, ...olympiadPapers]).slice(0, 30), () => (ar ? "مواضيع PDF" : "Sujets en PDF"));
    }
    const list = tab === "bac" ? bacPapers : tab === "olympiades" ? papersFor(competition, olympiadPapers) : [];
    return groupBy(list, (p) => p.yearLabel ?? String(p.year));
  }, [searching, shown, tab, competition, bacPapers, olympiadPapers, ar]);

  const courseGroups = useMemo(() => {
    if (searching) return groupBy(searchCourses(shown, allCourses), () => (ar ? "دروس" : "Cours"));
    if (tab !== "cours") return [];
    return groupBy(
      coursesFor(chapter, subjectCourses),
      (c) => CHAPTERS.find((x) => x.id === (chapter ?? c.chapters[0]))?.label[locale] ?? "",
    );
  }, [searching, shown, tab, chapter, subjectCourses, allCourses, ar, locale]);

  const empty = resources.length === 0 && paperGroups.length === 0 && courseGroups.length === 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="icon-tile h-12 w-12 bg-brand/10 text-brand">
          <Books size={26} weight="duotone" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-ink sm:text-3xl">{ar ? "مكتبة BacUp" : "Bibliothèque"}</h1>
          <p className="text-sm text-muted">
            {ar
              ? "أفضل المراجع المجانية، مرتّبة للباك C و D والأولمبياد."
              : "Les meilleures ressources gratuites, triées pour le bac C et D et les olympiades."}
          </p>
        </div>
      </div>

      <div className="field-wrap relative mt-5">
        <MagnifyingGlass size={20} weight="bold" className="field-icon" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          dir={query ? "auto" : undefined}
          aria-label={ar ? "ابحث في المكتبة" : "Chercher dans la bibliothèque"}
          placeholder={ar ? "تكامل، الأولمبياد الإفريقية 2024…" : "Suites, probabilités, OIM 2015…"}
          className="field !bg-white/90 !py-4 !pe-14 shadow-[var(--shadow-soft)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={ar ? "مسح البحث" : "Effacer la recherche"}
            className="press absolute inset-y-0 end-2 my-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-ink/5"
          >
            <X size={16} weight="bold" />
          </button>
        )}
      </div>

      {!searching && (
        <>
          <div className="mt-5 flex gap-1.5 rounded-[20px] bg-[#f6eee3] p-1.5">
            {TABS.map(({ id, label, icon: Ico }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setTab(id);
                    setChapter(null);
                  }}
                  className={[
                    "press flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-1 py-3 text-sm font-bold",
                    active ? "bg-white text-ink shadow-[var(--shadow-soft)]" : "text-muted hover:text-ink",
                  ].join(" ")}
                >
                  <Ico size={18} weight={active ? "fill" : "regular"} className={active ? "shrink-0 text-brand" : "shrink-0"} />
                  <span className="truncate">{label[locale]}</span>
                </button>
              );
            })}
          </div>

          {tab === "bac" && (
            <Hint>
              {ar
                ? `${bacPapers.length} موضوع باك موريتاني بصيغة PDF${filiere ? `، شعبة ${filiere}` : ""}.`
                : `${bacPapers.length} sujets du bac mauritanien en PDF${filiere ? `, série ${filiere}` : ""}.`}
            </Hint>
          )}

          {tab === "cours" && (
            <>
              <div className="mt-3 flex gap-2">
                {COURSE_SUBJECTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={subject === s.id}
                    onClick={() => {
                      setSubject(s.id);
                      setChapter(null);
                    }}
                    className={[
                      "press min-w-0 flex-1 cursor-pointer rounded-2xl border px-2 py-2.5 text-[13px] font-bold",
                      subject === s.id ? "border-brand bg-brand/10 text-brand" : "border-[var(--line)] bg-white/90 text-ink",
                    ].join(" ")}
                  >
                    {s.label[locale]}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip active={chapter === null} onClick={() => setChapter(null)}>
                  {ar ? "كل الفصول" : "Tous les chapitres"}
                </Chip>
                {chapters.map((c) => (
                  <Chip key={c.id} active={chapter === c.id} onClick={() => setChapter(c.id)}>
                    {c.label[locale]}
                  </Chip>
                ))}
              </div>
              <Hint>
                {subject === "maths"
                  ? ar
                    ? `${subjectCourses.length} درساً مجانياً بصيغة PDF وبالفرنسية: دروس BacUp أولاً، ثم دروس تحت رخصة حرة. اسم المؤلف تحت كل درس.`
                    : `${subjectCourses.length} cours gratuits en PDF, en français : d'abord les cours BacUp, puis des cours sous licence libre. L'auteur est indiqué sous chaque cours.`
                  : ar
                    ? `${subjectCourses.length} دروس BacUp مجانية بصيغة PDF وبالفرنسية، درس لكل فصل، مع مواضيع الباك الموريتاني.`
                    : `${subjectCourses.length} cours BacUp gratuits en PDF, en français, un par chapitre, avec les vrais sujets du bac mauritanien.`}
              </Hint>
            </>
          )}

          {tab === "olympiades" && (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {COMPETITIONS.map((c) => (
                  <Chip key={c.id} active={competition === c.id} onClick={() => setCompetition(c.id)}>
                    {c.label[locale]}
                  </Chip>
                ))}
              </div>
              <Hint>
                {ar
                  ? `${paperFileCount(olympiadPapers)} ملف PDF يُفتح من موقع مصدره.`
                  : `${paperFileCount(olympiadPapers)} PDF, ouverts depuis le site de leur source.`}
              </Hint>
            </>
          )}
        </>
      )}

      <div className="mt-5 grid gap-x-3 gap-y-5 md:grid-cols-2">
        {empty && (
          <div className="surface flex items-center gap-3 p-4 text-sm md:col-span-2 text-muted">
            <MagnifyingGlass size={22} weight="duotone" className="shrink-0" />
            {ar ? "لا توجد مراجع بهذه الكلمات." : "Aucune ressource ne correspond à ces mots."}
          </div>
        )}
        {resources.length > 0 && (
          <Section label={ar ? "مجموعات مصححة" : "Recueils corrigés"} wide={resources.length > 1}>
            {resources.map((r) => (
              <ResourceCard key={r.id} resource={r} locale={locale} />
            ))}
          </Section>
        )}
        {paperGroups.map((g) => (
          <Section key={g.label} label={g.label} wide={g.items.length > 1}>
            {g.items.map((p) => (
              <PaperCard key={p.id} paper={p} locale={locale} showYear={searching} />
            ))}
          </Section>
        ))}
        {courseGroups.map((g) => (
          <Section key={g.label} label={g.label} wide={g.items.length > 1}>
            {g.items.map((c) => (
              <CourseCard key={c.id} course={c} locale={locale} />
            ))}
          </Section>
        ))}
      </div>

      <p className="mt-6 text-center text-xs leading-5 text-muted">
        {ar
          ? "كل بطاقة تفتح ملف PDF في صفحة جديدة، من موقع مصدره، دون كلمة سر."
          : "Chaque fiche ouvre un PDF dans un nouvel onglet, depuis le site de sa source, sans mot de passe."}
      </p>
    </main>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-3 px-1 text-xs leading-[18px] text-muted">{children}</p>;
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={[
        "press cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold",
        active ? "border-ink bg-ink text-white" : "border-[var(--line)] bg-white/90 text-ink hover:bg-white",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/** Un groupe d'une seule fiche tient sur une colonne : deux groupes se suivent sur la même ligne. */
function Section({ label, wide, children }: { label: string; wide: boolean; children: ReactNode }) {
  return (
    <section className={wide ? "md:col-span-2" : ""}>
      <h2 className="px-1 text-xs font-bold uppercase tracking-wide text-muted">{label}</h2>
      <div className={wide ? "mt-2 grid gap-3 md:grid-cols-2" : "mt-2"}>{children}</div>
    </section>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-[#f6eee3] px-2.5 py-1 text-[11px] font-semibold text-muted">{children}</span>;
}

/** Titre d'une fiche : le lien couvre toute la carte (after:inset-0). */
function CardTitle({ href, title, source, locale }: { href: string; title: string; source: string; locale: Loc }) {
  return (
    <div className="flex items-start gap-3">
      <span className="icon-tile h-11 w-11 bg-brand/10 text-brand">
        <FilePdf size={22} weight="duotone" />
      </span>
      <div className="min-w-0 flex-1">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[15px] font-bold text-ink after:absolute after:inset-0 after:rounded-[1.75rem]"
        >
          {title}
        </a>
        <p className="mt-0.5 truncate text-xs font-semibold text-brand">
          {locale === "ar" ? "عبر" : "via"} {source}
        </p>
      </div>
      <ArrowSquareOut size={18} weight="bold" className="shrink-0 text-muted rtl:-scale-x-100" />
    </div>
  );
}

function CourseCard({ course: c, locale }: { course: OpenCourse; locale: Loc }) {
  const ar = locale === "ar";
  return (
    <article className="surface surface-hover relative p-4">
      <CardTitle href={courseHref(c.url)} title={c.title} source={c.source} locale={locale} />
      <p className="mt-2.5 text-[13px] text-ink">
        {ar ? "تأليف " : "Par "}
        <span className="font-semibold">{c.author}</span>
        {c.licence && (
          <>
            {" · "}
            <a
              href={LICENCE_URL[c.licence]}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 font-semibold text-muted underline"
            >
              {c.licence}
            </a>
          </>
        )}
      </p>
      {c.note && <p className="mt-1.5 text-xs leading-[18px] text-muted">{c.note[locale]}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag>FR</Tag>
        <Tag>PDF</Tag>
      </div>
    </article>
  );
}

function ResourceCard({ resource: r, locale }: { resource: LibraryResource; locale: Loc }) {
  const ar = locale === "ar";
  return (
    <article className="surface surface-hover relative p-4">
      <CardTitle href={r.url} title={r.title[locale]} source={r.source} locale={locale} />
      <p className="mt-2.5 text-[13px] leading-5 text-muted">{r.advice[locale]}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Tag>{r.langs.join(" · ")}</Tag>
        {r.corrected && (
          <span className="flex items-center gap-1 rounded-full bg-brand-2/15 px-2.5 py-1 text-[11px] font-semibold text-green-800">
            <SealCheck size={12} weight="fill" />
            {ar ? "مع التصحيح" : "Avec corrigé"}
          </span>
        )}
        <Tag>{formatLine(r, locale)}</Tag>
      </div>
      {isHeavy(r) && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-700">
          <WifiHigh size={13} weight="bold" className="shrink-0" />
          {ar ? "ملف كبير: يُفضّل استعمال الواي فاي." : "Gros fichier : préfère le Wi-Fi."}
        </p>
      )}
    </article>
  );
}

/** Un sujet du bac ou d'olympiade : un bouton par fichier PDF (sujet, corrigé, langue). */
function PaperCard({ paper: p, locale, showYear }: { paper: OlympiadPaper; locale: Loc; showYear: boolean }) {
  const year = p.yearLabel ?? String(p.year);
  const title = p.title[locale];
  return (
    <article className="surface p-4">
      <h3 className="text-[15px] font-bold text-ink">{showYear && !title.includes(year) ? `${title} · ${year}` : title}</h3>
      <p className="mt-0.5 truncate text-xs font-semibold text-brand">
        {locale === "ar" ? "عبر" : "via"} {p.source}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {p.files.map((f) => {
          const label = fileLabel(f, locale);
          return (
            <a
              key={f.url}
              href={f.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${title} ${year}, ${label}, PDF`}
              className={[
                "press flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold",
                f.kind === "sujet" ? "bg-brand/10 text-brand" : "bg-brand-2/12 text-green-800",
              ].join(" ")}
            >
              <FilePdf size={14} weight="fill" />
              {label}
            </a>
          );
        })}
      </div>
    </article>
  );
}
