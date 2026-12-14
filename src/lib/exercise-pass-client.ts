/**
 * Garde dans le navigateur le passe d'un exercice entier déjà payé, pour que
 * l'élève ne repaie pas s'il recharge la page ou relance « Corriger toutes les
 * questions » sur le même énoncé dans la journée. Le serveur revérifie tout.
 */
import { exercisePassKey } from "@/lib/exercise-price";

const STORE = "bacup-exercise-pass";
const MAX = 20;

type Saved = Record<string, string>;

function read(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? "{}");
    return v && typeof v === "object" ? (v as Saved) : {};
  } catch {
    return {};
  }
}

function expiry(pass: string): number {
  const exp = Number(pass.split(".")[2]);
  return Number.isFinite(exp) ? exp : 0;
}

/** Passe encore valable pour cet énoncé, ou `null`. */
export function loadExercisePass(exercise: string): string | null {
  if (typeof window === "undefined") return null;
  const pass = read()[exercisePassKey(exercise)];
  return typeof pass === "string" && expiry(pass) > Date.now() + 60_000 ? pass : null;
}

export function saveExercisePass(exercise: string, pass: string): void {
  if (typeof window === "undefined") return;
  const now = Date.now();
  const kept = Object.entries(read())
    .filter(([, p]) => typeof p === "string" && expiry(p) > now)
    .slice(-(MAX - 1));
  const next: Saved = Object.fromEntries(kept);
  next[exercisePassKey(exercise)] = pass;
  try {
    localStorage.setItem(STORE, JSON.stringify(next));
  } catch {
    /* stockage plein ou interdit : l'élève repaiera, rien de grave */
  }
}
