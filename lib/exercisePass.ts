/**
 * Prix fixe d'un exercice entier (« Corriger toutes les questions ») et passe
 * déjà payé, gardé sur le téléphone pour ne pas repayer le même énoncé dans la
 * journée. Le serveur revérifie tout ; la constante doit rester égale à celle
 * du site (src/lib/exercise-price.ts).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

/** Prix d'un exercice entier, quel que soit le nombre de questions. */
export const EXERCISE_PRICE_CREDITS = 3;

/** Prix d'un exercice entier dont toutes les corrections existent déjà (le serveur décide). */
export const EXERCISE_REUSED_PRICE_CREDITS = 1;

const STORE = "bacup_exercise_pass_v1";
const MAX = 20;

type Saved = Record<string, string>;

/** Même normalisation que le site. */
export function exercisePassKey(exercise: string): string {
  return (exercise ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

function expiry(pass: string): number {
  const exp = Number(pass.split(".")[2]);
  return Number.isFinite(exp) ? exp : 0;
}

async function read(): Promise<Saved> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(STORE)) ?? "{}");
    return v && typeof v === "object" ? (v as Saved) : {};
  } catch {
    return {};
  }
}

/** Passe encore valable pour cet énoncé, ou `null`. */
export async function loadExercisePass(exercise: string): Promise<string | null> {
  const pass = (await read())[exercisePassKey(exercise)];
  return typeof pass === "string" && expiry(pass) > Date.now() + 60_000 ? pass : null;
}

export async function saveExercisePass(exercise: string, pass: string): Promise<void> {
  const now = Date.now();
  const kept = Object.entries(await read())
    .filter(([, p]) => typeof p === "string" && expiry(p) > now)
    .slice(-(MAX - 1));
  const next: Saved = Object.fromEntries(kept);
  next[exercisePassKey(exercise)] = pass;
  try {
    await AsyncStorage.setItem(STORE, JSON.stringify(next));
  } catch {
    /* stockage plein : l'élève repaiera, rien de grave */
  }
}
