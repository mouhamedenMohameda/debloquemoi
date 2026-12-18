/**
 * Pour lancer avec `node` (types effacés, sans npm install) un module du site
 * qui importe ses voisins sans extension (`import … from "./rappels"`, comme le
 * veut Next.js) : un crochet de résolution essaie « .ts » quand le fichier
 * sans extension n'existe pas, et déclare les .ts du site en ESM (le package.json
 * n'a pas de "type" : sans cela Node avertit à chaque import). À appeler avant le
 * premier `import()` dynamique.
 * Sert aux tests (`node --test`) et à scripts/hint-prompt.ts.
 */
import * as nodeModule from "node:module";

const HOOK = `function esm(r) {
  return r.url.endsWith(".ts") && !r.url.includes("/node_modules/") ? { ...r, format: "module-typescript" } : r;
}
export async function resolve(specifier, context, nextResolve) {
  try {
    return esm(await nextResolve(specifier, context));
  } catch (err) {
    if (/^\\.{1,2}\\//.test(specifier) && !/\\.[cm]?[jt]sx?$/.test(specifier)) {
      return esm(await nextResolve(specifier + ".ts", context));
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
