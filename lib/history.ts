/**
 * Historique des exercices traités, lié au compte.
 *
 * Même modèle que le site (HomeClient.tsx) : une session = un exercice, avec
 * ses corrections rangées par question (« groupes »). La liste est gardée sur
 * le téléphone (AsyncStorage, clé `debloquemoi_sessions_v1:{email}` : l'email
 * tient lieu d'id stable, l'id numérique n'étant pas exposé par /me) et
 * synchronisée avec le compte sur auth-api (lib/historySync.ts) : le même
 * compte voit les mêmes exercices sur le téléphone et sur le site.
 *
 * Les sessions enregistrées par l'ancienne version de l'app (liste plate
 * `hints`) sont converties à la lecture.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { authApi } from "./api";
import { archivePreview } from "./archivePreview";
import { HistorySync } from "./historySync";

const HISTORY_KEY_PREFIX = "debloquemoi_sessions_v1:";
const MAX_SESSIONS = 50;

export type AppMode = "correct" | "explain";
/** 1 idée, 2 étape, 3 calcul amorcé (IA) ; 4 corrigé complet. */
export type HintLevel = 1 | 2 | 3 | 4;

export type Usage = { prompt: number; completion: number; total: number; model: string };

export type Hint = {
  level: HintLevel;
  text: string;
  usage?: Usage;
  mode?: AppMode;
  similarExam?: string | null;
  /** Réponse servie depuis le cache : aucun appel IA, rien n'a été débité. */
  cached?: boolean;
  /** Crédits réellement débités pour cette réponse (exercice entier : tout sur la première). */
  debitedCredits?: number;
};

/** Toutes les aides demandées pour UNE question (focus) donnée. */
export type CorrectionGroup = {
  focusKey: string;
  focusLabel: string;
  hints: Hint[];
};

export type SavedSession = {
  id: string;
  createdAt: number;
  updatedAt: number;
  mode: AppMode;
  subjectId: string;
  chapterId: string;
  exercise: string;
  correction?: string;
  focusQuestion: string;
  treatAll: boolean;
  groups: CorrectionGroup[];
};

export const FOCUS_KEY_ALL = "__all__";

function keyFor(userId: string): string {
  return `${HISTORY_KEY_PREFIX}${userId}`;
}

export function makeSessionId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Aperçu de l'énoncé dans l'archive : formules en texte lisible, coupé sur un mot. */
export function sessionTitle(s: SavedSession, emptyText: string): string {
  return archivePreview(s.exercise || s.correction || "") || emptyText;
}

type HomeTexts = {
  timeJustNow: string;
  timeMinutesAgo: string;
  timeHoursAgo: string;
  timeDaysAgo: string;
};

export function relativeTime(t: number, tHome: HomeTexts, locale: string): string {
  const d = (Date.now() - t) / 1000;
  if (d < 60) return tHome.timeJustNow;
  if (d < 3600) return tHome.timeMinutesAgo.replace("{count}", String(Math.floor(d / 60)));
  if (d < 86400) return tHome.timeHoursAgo.replace("{count}", String(Math.floor(d / 3600)));
  if (d < 604800) return tHome.timeDaysAgo.replace("{count}", String(Math.floor(d / 86400)));
  return new Date(t).toLocaleDateString(locale === "ar" ? "ar-MR" : "fr-FR");
}

/** Historique du compte, copie locale + synchronisation avec auth-api. */
export function createHistorySync(userId: string): HistorySync<SavedSession> {
  return new HistorySync<SavedSession>({
    cacheKey: keyFor(userId),
    max: MAX_SESSIONS,
    validate: normalize,
    store: {
      get: (k) => AsyncStorage.getItem(k),
      set: (k, v) => AsyncStorage.setItem(k, v),
      remove: (k) => AsyncStorage.removeItem(k),
    },
    transport: {
      list: async () => (await authApi.get<{ sessions: unknown[] }>("/api/history/sessions")).sessions as SavedSession[],
      listIfChanged: async (etag) => {
        const r = await authApi.getIfChanged<{ sessions: unknown[] }>("/api/history/sessions", etag);
        return { data: r.data?.sessions as SavedSession[] | undefined, etag: r.etag };
      },
      importMany: async (sessions) =>
        (await authApi.post<{ sessions: unknown[] }>("/api/history/sessions/import", { sessions }))
          .sessions as SavedSession[],
      put: async (session) => {
        await authApi.put(`/api/history/sessions/${encodeURIComponent(session.id)}`, session);
      },
      remove: async (id) => {
        await authApi.delete(`/api/history/sessions/${encodeURIComponent(id)}`);
      },
    },
  });
}

/** Valide une session lue sur le téléphone, et convertit l'ancien format. */
function normalize(s: unknown): SavedSession | null {
  if (!s || typeof s !== "object") return null;
  const o = s as Record<string, unknown>;
  if (typeof o.id !== "string" || typeof o.exercise !== "string") return null;
  const base = {
    id: o.id,
    createdAt: typeof o.createdAt === "number" ? o.createdAt : Date.now(),
    updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : Date.now(),
    mode: (o.mode === "explain" ? "explain" : "correct") as AppMode,
    subjectId: typeof o.subjectId === "string" ? o.subjectId : "math",
    chapterId: typeof o.chapterId === "string" ? o.chapterId : "autre",
    exercise: o.exercise,
    correction: typeof o.correction === "string" ? o.correction : undefined,
    focusQuestion: typeof o.focusQuestion === "string" ? o.focusQuestion : "",
  };
  if (Array.isArray(o.groups)) {
    return { ...base, treatAll: o.treatAll !== false, groups: o.groups as CorrectionGroup[] };
  }
  if (!Array.isArray(o.hints)) return null;

  // Ancien format : liste plate d'indices, `label` pour les corrections par question.
  type OldHint = { level?: number; text?: string; mode?: string; similar_exam?: string | null; cached?: boolean; label?: string };
  const groups: CorrectionGroup[] = [];
  for (const h of o.hints as OldHint[]) {
    if (!h || typeof h.text !== "string") continue;
    const focusKey = h.label || base.focusQuestion.trim() || FOCUS_KEY_ALL;
    const focusLabel = h.label || base.focusQuestion.trim() || "Cet exercice";
    let g = groups.find((x) => x.focusKey === focusKey);
    if (!g) {
      g = { focusKey, focusLabel, hints: [] };
      groups.push(g);
    }
    const level = (h.label ? 4 : Math.min(3, Math.max(1, Number(h.level) || 1))) as HintLevel;
    const hint: Hint = {
      level,
      text: h.text,
      mode: h.mode === "explain" ? "explain" : "correct",
      similarExam: h.similar_exam ?? null,
      cached: h.cached === true,
    };
    g.hints = [...g.hints.filter((x) => x.level !== level), hint].sort((a, b) => a.level - b.level);
  }
  return { ...base, treatAll: !base.focusQuestion.trim(), groups };
}

/** Efface tout l'historique local d'un compte (après suppression du compte ;
 *  le serveur efface le sien avec le compte). */
export async function clearSessions(userId: string): Promise<void> {
  try {
    const key = keyFor(userId);
    await AsyncStorage.multiRemove([key, `${key}:pending`, `${key}:synced`, `${key}:etag`]);
  } catch {
    // stockage indisponible : rien à effacer
  }
}
