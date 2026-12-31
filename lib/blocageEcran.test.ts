/** bun run lib/blocageEcran.test.ts */
import { creerBlocage, type ModuleCapture } from "./blocageEcranCore";

let echecs = 0;
function ok(cond: unknown, nom: string) {
  if (cond) console.log(`✓ ${nom}`);
  else {
    echecs++;
    console.error(`✗ ${nom}`);
  }
}

async function main() {
  // Sans module (appli 1.0.3) : rien ne plante, rien n'est bloqué.
  const sans = creerBlocage(null);
  ok(!sans.disponible, "sans module : indisponible");
  await sans.bloquer("cours");
  await sans.liberer("cours");
  ok(true, "sans module : bloquer et libérer ne lèvent pas");

  // Avec module : chaque écran bloque et libère avec sa propre clé.
  const appels: string[] = [];
  const mod: ModuleCapture = {
    preventScreenCaptureAsync: async (k) => void appels.push(`bloque:${k}`),
    allowScreenCaptureAsync: async (k) => void appels.push(`libere:${k}`),
  };
  const avec = creerBlocage(mod);
  ok(avec.disponible, "avec module : disponible");
  await avec.bloquer("video");
  await avec.liberer("video");
  ok(appels.join(",") === "bloque:video,libere:video", "avec module : la clé est transmise");

  // Une erreur du système ne remonte pas jusqu'à l'écran.
  const casse = creerBlocage({
    preventScreenCaptureAsync: async () => {
      throw new Error("refus");
    },
    allowScreenCaptureAsync: async () => {
      throw new Error("refus");
    },
  });
  let leve = false;
  try {
    await casse.bloquer("cours");
    await casse.liberer("cours");
  } catch {
    leve = true;
  }
  ok(!leve, "erreur du module : avalée");

  if (echecs) process.exit(1);
}

void main();
