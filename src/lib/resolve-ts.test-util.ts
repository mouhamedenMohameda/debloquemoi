/**
 * Pour lancer avec `node` (types effacés, sans npm install) un module du site
 * qui importe ses voisins sans extension (`import … from "./rappels"`, comme le
 * veut Next.js) : un crochet de résolution essaie « .ts » quand le fichier
 * sans extension n'existe pas. À appeler avant le premier `import()` dynamique.
 * Sert aux tests (`node --test`) et à scripts/hint-prompt.ts.
 */
import * as nodeModule from "node:module";

const HOOK = `export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if (/^\\.{1,2}\\//.test(specifier) && !/\\.[cm]?[jt]sx?$/.test(specifier)) {
      return nextResolve(specifier + ".ts", context);
    }
    throw err;
  }
}`;

let done = false;

export function registerTsResolve(): void {
  if (done) return;
  done = true;
  (nodeModule as unknown as { register: (url: string) => void }).register(
    "data:text/javascript," + encodeURIComponent(HOOK),
  );
}
