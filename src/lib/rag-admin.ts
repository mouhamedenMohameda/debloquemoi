/**
 * Client TypeScript pour l'admin API du rag-service.
 *
 * Server-only : utilise la clé S2S. Les appels viennent des routes
 * /api/admin/exercices/* qui proxient après avoir vérifié que
 * l'utilisateur connecté est admin (auth-api me().is_admin).
 */
import "server-only";

const BASE = process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:8001";
const S2S_KEY = process.env.RAG_S2S_KEY ?? "";

export type ExerciceListItem = {
  id: string;
  titre?: string;
  matiere_id: string;
  filiere_id: string;
  fichier: string;
  annee: number;
  session: string;
  exercice_numero?: string | number;
  chapitre: string;
  notions_count: number;
  ennonce_preview: string;
  has_correction: boolean;
  is_skeleton: boolean;
  validated_by_admin: boolean;
  updated_at: string | null;
};

export type ExerciceFull = {
  id: string;
  titre?: string;
  matiere_id: string;
  filiere_id: string;
  fichier: string;
  annee: number;
  session: string;
  filiere: string;
  matiere: string;
  exercice_numero: string | number;
  chapitre: string;
  chapitres?: string[];
  notions_traitees: string[];
  ennonce_complet: string;
  correction?: string;
  donnees_fournies?: Record<string, unknown>;
  validated_by_admin?: boolean;
  correction_officielle?: boolean;
  figures_enonce?: { id: string; url: string; legende: string; legende_ar: string; alt: string }[];
  figures_correction?: { id: string; url: string; legende: string; legende_ar: string; alt: string }[];
  is_skeleton?: boolean;
  updated_at?: string;
};

export type ExerciceUpdate = {
  ennonce_complet?: string;
  correction?: string;
  notions_traitees?: string[];
  notion_ids?: string[];
  chapitre?: string;
  fichier?: string;
  validated_by_admin?: boolean;
  correction_officielle?: boolean;
};

export type ExerciceCreate = {
  filiere_id: "C" | "D";
  matiere_id: "math" | "pc" | "svt";
  annee: number;
  session: "Normale" | "Complémentaire";
  exercice_numero: number;
};

export type AdminStats = {
  total: number;
  validated: number;
  remaining: number;
  validated_pct: number;
  scope?: string;
  with_correction?: number;
  by_matiere: Record<string, number>;
  by_year: Record<string, number>;
  top_chapitres: Record<string, number>;
};

export type ExerciceNeighbors = {
  prev: string | null;
  next: string | null;
  position: number | null;
  total: number;
};

class RagAdminError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  if (!S2S_KEY) {
    throw new RagAdminError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  }
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      "X-Api-Key": S2S_KEY,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new RagAdminError(res.status, text || res.statusText);
  }
  return (await res.json()) as T;
}

export async function listExercises(params: {
  matiere?: string;
  filiere?: string;
  annee?: number;
  validated?: boolean;
  skeleton?: boolean;
  q?: string;
  sort?: "chronological" | "unvalidated_first" | "id";
  limit?: number;
  offset?: number;
}): Promise<{ total: number; items: ExerciceListItem[]; limit: number; offset: number }> {
  const qs = new URLSearchParams();
  if (params.matiere) qs.set("matiere", params.matiere);
  if (params.filiere) qs.set("filiere", params.filiere);
  if (params.annee) qs.set("annee", String(params.annee));
  if (params.validated !== undefined) qs.set("validated", String(params.validated));
  if (params.skeleton !== undefined) qs.set("skeleton", String(params.skeleton));
  if (params.q) qs.set("q", params.q);
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  return call(`/admin/exercises?${qs.toString()}`);
}

export async function createExercise(body: ExerciceCreate): Promise<ExerciceFull> {
  return call(`/admin/exercises`, { method: "POST", body: JSON.stringify(body) });
}

export async function deleteExercise(id: string): Promise<{ deleted: boolean; id: string }> {
  return call(`/admin/exercises/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getExercise(id: string): Promise<ExerciceFull> {
  return call(`/admin/exercises/${encodeURIComponent(id)}`);
}

export async function patchExercise(
  id: string,
  body: ExerciceUpdate,
): Promise<ExerciceFull> {
  return call(`/admin/exercises/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function getNeighbors(
  id: string,
  opts: { only_unvalidated?: boolean; matiere?: string; filiere?: string } = {},
): Promise<ExerciceNeighbors> {
  const qs = new URLSearchParams();
  if (opts.only_unvalidated) qs.set("only_unvalidated", "true");
  if (opts.matiere) qs.set("matiere", opts.matiere);
  if (opts.filiere) qs.set("filiere", opts.filiere);
  return call(`/admin/exercises/${encodeURIComponent(id)}/neighbors?${qs.toString()}`);
}

export async function getAdminStats(): Promise<AdminStats> {
  return call(`/admin/stats`);
}

// ─── Cours (admin_courses.py) ────────────────────────────────────────────────

export type NotionListItem = {
  notion_id: string;
  label: string;
  matiere_id: string;
  chapitre: string | null;
  nb_exos: number;
  filieres: string[];
  has_course: boolean;
  course_generated_at: string | null;
  course_edited_at: string | null;
  course_validated: boolean;
};

export type NotionListResponse = {
  items: NotionListItem[];
  total: number;
  offset: number;
  limit: number;
  stats: {
    total_notions: number;
    with_course: number;
    without_course: number;
    /** notions retenues dans les chapitres (le vrai périmètre des cours) */
    chapter_notions?: number;
    chapter_notions_with_course?: number;
  };
};

export type CourseEntry = {
  content: string;
  model: string;
  generated_at: string;
  edited_at: string | null;
  validated_by_admin: boolean;
  notion_label: string;
  context_exo_ids: string[];
};

export type CourseExoRef = {
  id: string;
  annee: number;
  session: string;
  filiere_id: string;
  matiere_id: string;
  exercice_numero: string | number;
  ennonce_preview: string;
};

export type CourseDetail = {
  notion_id: string;
  label: string;
  matiere_id: string;
  chapitre: string | null;
  exos: CourseExoRef[];
  course: CourseEntry | null;
};

export async function listNotions(params: {
  matiere?: string;
  filiere?: string;
  min_exos?: number;
  has_course?: boolean;
  q?: string;
  sort?: "nb_exos_desc" | "nb_exos_asc" | "label" | "notion_id";
  limit?: number;
  offset?: number;
} = {}): Promise<NotionListResponse> {
  const qs = new URLSearchParams();
  if (params.matiere) qs.set("matiere", params.matiere);
  if (params.filiere) qs.set("filiere", params.filiere);
  if (params.min_exos !== undefined) qs.set("min_exos", String(params.min_exos));
  if (params.has_course !== undefined) qs.set("has_course", String(params.has_course));
  if (params.q) qs.set("q", params.q);
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  return call(`/admin/courses/notions?${qs.toString()}`);
}

export async function getCourseDetail(notion_id: string): Promise<CourseDetail> {
  return call(`/admin/courses/${encodeURIComponent(notion_id)}`);
}

export async function generateCourse(
  notion_id: string,
  opts: { force?: boolean; max_context_exos?: number } = {},
): Promise<{ notion_id: string; label: string; course: CourseEntry }> {
  return call(`/admin/courses/${encodeURIComponent(notion_id)}/generate`, {
    method: "POST",
    body: JSON.stringify({
      force: opts.force ?? false,
      max_context_exos: opts.max_context_exos ?? 5,
    }),
  });
}

export async function patchCourse(
  notion_id: string,
  body: { content?: string; validated_by_admin?: boolean },
): Promise<{ notion_id: string; course: CourseEntry }> {
  return call(`/admin/courses/${encodeURIComponent(notion_id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteCourse(notion_id: string): Promise<{ ok: boolean }> {
  return call(`/admin/courses/${encodeURIComponent(notion_id)}`, { method: "DELETE" });
}

// ─── Chapitres / publication (admin_chapters.py) ─────────────────────────────

export type ChapterScope = {
  filiere_id: string;
  matiere_id: string;
  chapitre: string;
};

export type ChapterChecks = {
  exercises: number;
  exercises_validated: number;
  corrections_ready: number;
  notions_curated: boolean;
  notions: number;
  lessons_validated: number;
  exercises_without_chapter_notion: string[];
  ready: boolean;
};

export type ChapterGridRow = ChapterScope & {
  status: "draft" | "published";
  published_at: string | null;
  years: [number, number] | null;
  checks: ChapterChecks;
};

export type ChapterGrid = {
  items: ChapterGridRow[];
  unassigned: { filiere_id: string; matiere_id: string; exercises: number }[];
};

export type ChapterNotionRow = {
  notion_id: string;
  label: string;
  known: boolean;
  exercises_in_chapter: number;
  has_course: boolean;
  course_validated: boolean;
};

export type ChapterExerciseRow = {
  id: string;
  titre?: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  notion_ids: string[];
  has_correction: boolean;
  validated_by_admin: boolean;
  is_skeleton: boolean;
  ennonce_preview: string;
};

export type ChapterDetail = ChapterScope & {
  status: "draft" | "published";
  published_at: string | null;
  notions_curated: boolean;
  notions: ChapterNotionRow[];
  other_notions_in_exercises: ChapterNotionRow[];
  exercises: ChapterExerciseRow[];
  checks: ChapterChecks;
};

export type ChapterOccurrence = {
  id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  enonce: string;
  correction: string | null;
};

export type ChapterViewNotion = {
  notion_id: string;
  label: string;
  lesson: string | null;
  years: number[];
  occurrences: ChapterOccurrence[];
  admin?: {
    hidden_unvalidated_exercises: number;
    lesson_exists: boolean;
    lesson_hidden_unvalidated: boolean;
  };
};

export type ChapterView = ChapterScope & {
  status: "draft" | "published";
  notions: ChapterViewNotion[];
};

function scopeQs(s: { filiere: string; matiere: string; chapitre: string }): string {
  return new URLSearchParams({
    filiere: s.filiere,
    matiere: s.matiere,
    chapitre: s.chapitre,
  }).toString();
}

export async function listChapters(
  params: { filiere?: string; matiere?: string } = {},
): Promise<ChapterGrid> {
  const qs = new URLSearchParams();
  if (params.filiere) qs.set("filiere", params.filiere);
  if (params.matiere) qs.set("matiere", params.matiere);
  return call(`/admin/chapters?${qs.toString()}`);
}

export async function getChapterDetail(s: {
  filiere: string;
  matiere: string;
  chapitre: string;
}): Promise<ChapterDetail> {
  return call(`/admin/chapters/detail?${scopeQs(s)}`);
}

export async function getChapterPreview(s: {
  filiere: string;
  matiere: string;
  chapitre: string;
}): Promise<ChapterView> {
  return call(`/admin/chapters/preview?${scopeQs(s)}`);
}

export async function setChapterNotions(
  body: ChapterScope & { notion_ids: string[] },
): Promise<unknown> {
  return call(`/admin/chapters/notions`, { method: "PUT", body: JSON.stringify(body) });
}

export async function publishChapter(
  body: ChapterScope & { published: boolean },
): Promise<unknown> {
  return call(`/admin/chapters/publish`, { method: "POST", body: JSON.stringify(body) });
}

export async function createRegistryNotion(body: {
  matiere_id: string;
  label: string;
}): Promise<{ notion_id: string; created: boolean; label: string }> {
  return call(`/admin/chapters/registry-notion`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// ─── Savoir-faire des annales (savoir_faire.py) ──────────────────────────────

export type SkillStatut = "propose" | "valide";

export type SkillRow = {
  id: string;
  label: string;
  statut: SkillStatut;
  generique: boolean;
  nouveau: boolean;
  notions: number;
  questions: number;
  questions_heritees: number;
  sujets: number;
  premiere_annee: number | null;
  derniere_annee: number | null;
};

export type SkillOverview = {
  matiere: string;
  chapitres: { chapitre: string; skills: SkillRow[] }[];
  totaux: {
    skills: number;
    valides: number;
    notions: number;
    notions_sans: number;
    questions: number;
    questions_sans: number;
    questions_heritees: number;
    sujets: number;
  };
};

export type SkillRef = { id: string; label: string; chapitre?: string };

export type SkillQuestion = {
  exo_id: string;
  key: string;
  question: string;
  annee: number | null;
  filiere: string | null;
  session: string | null;
  exercice: string | number | null;
  source: "admin" | "motifs" | "herite" | "aucun";
  skills: SkillRef[];
};

export type SkillNotion = {
  id: string;
  label: string;
  exercices: number;
  source: "admin" | "propose" | "motifs";
  skills: string[];
};

export type SkillDetail = {
  skill: { id: string; label: string; chapitre: string; statut: SkillStatut; generique: boolean; nouveau: boolean };
  notions: SkillNotion[];
  questions: SkillQuestion[];
  questions_total: number;
  autres: SkillRef[];
};

export type SkillsToClassify = {
  notions: { id: string; label: string }[];
  questions: SkillQuestion[];
  questions_total: number;
  autres: SkillRef[];
};

export type SkillAction =
  | { action: "skill"; id: string; label?: string; statut?: SkillStatut }
  | { action: "nouveau"; chapitre: string; label: string }
  | { action: "fusion"; source: string; target: string }
  | { action: "notion"; notion_id: string; skills: string[] }
  | { action: "question"; exo_id: string; key: string; skills: string[] };

export async function getSkillOverview(matiere = "math"): Promise<SkillOverview> {
  return call(`/admin/savoir-faire?${new URLSearchParams({ matiere })}`);
}

export async function getSkillDetail(id: string, matiere = "math"): Promise<SkillDetail> {
  return call(`/admin/savoir-faire/detail?${new URLSearchParams({ id, matiere })}`);
}

export async function getSkillsToClassify(matiere = "math"): Promise<SkillsToClassify> {
  return call(`/admin/savoir-faire/a-classer?${new URLSearchParams({ matiere })}`);
}

export async function applySkillAction(a: SkillAction, matiere = "math"): Promise<unknown> {
  switch (a.action) {
    case "skill":
      return call(`/admin/savoir-faire/skill`, {
        method: "PUT",
        body: JSON.stringify({ matiere, id: a.id, label: a.label, statut: a.statut }),
      });
    case "nouveau":
      return call(`/admin/savoir-faire/skill`, {
        method: "POST",
        body: JSON.stringify({ matiere, chapitre: a.chapitre, label: a.label }),
      });
    case "fusion":
      return call(`/admin/savoir-faire/merge`, {
        method: "POST",
        body: JSON.stringify({ matiere, source: a.source, target: a.target }),
      });
    case "notion":
      return call(`/admin/savoir-faire/notion`, {
        method: "PUT",
        body: JSON.stringify({ matiere, notion_id: a.notion_id, skills: a.skills }),
      });
    case "question":
      return call(`/admin/savoir-faire/question`, {
        method: "PUT",
        body: JSON.stringify({ matiere, exo_id: a.exo_id, key: a.key, skills: a.skills }),
      });
  }
}

export { RagAdminError };

// ── Réglages du correcteur (rag-service /admin/correcteur/reglages) ──────────

export type CorrecteurReglages = {
  /** Fiches des cours BacUp dans la consigne du correcteur (éteint par défaut). */
  fiches_cours: boolean;
};

export async function getCorrecteurReglages(): Promise<CorrecteurReglages> {
  return call(`/admin/correcteur/reglages`);
}

export async function setCorrecteurReglages(r: Partial<CorrecteurReglages>): Promise<CorrecteurReglages> {
  return call(`/admin/correcteur/reglages`, { method: "PUT", body: JSON.stringify(r) });
}

// ── Alertes « cours à revoir » (rag-service /admin/correcteur/alertes) ───────

export type AlerteCours = {
  id: string;
  matiere: "math" | "pc" | "svt";
  chapitre: string;
  notion: string;
  /** « absente », « trop peu » ou « cours absent » (chapitre sans cours BacUp). */
  statut_cours: string;
  statut: "nouvelle" | "corrigee" | "faux_signal";
  nb_exercices: number;
  /** « code » (notion sans fiche) et/ou « ia » (ligne cachée du correcteur). */
  sources: string[];
  questions: string[];
  exemples?: { exercice: string; id: string | null; extrait: string }[];
  cours: { dossier: string; pdf: string }[];
  premiere: string;
  derniere?: string;
};

export async function getAlertesCours(statut?: string, matiere?: string): Promise<{ alertes: AlerteCours[] }> {
  const q = new URLSearchParams();
  if (statut) q.set("statut", statut);
  if (matiere) q.set("matiere", matiere);
  return call(`/admin/correcteur/alertes?${q}`);
}

export async function setAlerteCoursStatut(id: string, statut: string): Promise<AlerteCours> {
  return call(`/admin/correcteur/alertes/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ statut }),
  });
}
