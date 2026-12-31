// Simulation du lecteur HTML (lib/videoPlayer.ts) avec de faux éléments <video>/<audio> :
// enchaînement des étapes, attente d'une étape pas encore téléchargée, rattrapage de dérive.
//
//   bun run lib/videoPlayer.test.ts     (ou: npm test)
import { lecteurHtml, scriptCommande } from "./videoPlayer";

const html = lecteurHtml("Téléchargement de l'étape {n}…");
const script = html.split("<script>")[1].split("</script>")[0];

type L = Record<string, Function[]>;
class Media {
  id: string; src: string | null = null; currentTime = 0; paused = true; ended = false; muted = false; playbackRate = 1; readyState = 4;
  ls: L = {}; classList = new Set<string>(); duree = 0;
  constructor(id: string) { this.id = id; }
  getAttribute(k: string) { return k === "src" ? this.src : null; }
  setAttribute(k: string, v: string) { if (k === "src") { this.src = v; this.duree = DUREES[v] ?? 5; this.currentTime = 0; this.ended = false; } }
  removeAttribute() { this.src = null; }
  load() {}
  play() { if (!this.src) return Promise.reject(new Error("pas de source")); this.paused = false; this.ended = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  addEventListener(t: string, f: Function) { (this.ls[t] ??= []).push(f); }
  emit(t: string) { for (const f of this.ls[t] ?? []) f(); }
}
const DUREES: Record<string, number> = {};
const els: Record<string, any> = {};
for (const id of ["v0", "v1", "a0", "a1"]) els[id] = new Media(id);
for (const id of ["v0", "v1"]) { const m = els[id]; m.classList = { s: new Set(), add(x: string) { this.s.add(x); }, remove(x: string) { this.s.delete(x); }, has(x: string) { return this.s.has(x); } }; }
els.attente = { textContent: "", className: "" };
els.barre = { style: { width: "0" } };
const messages: any[] = [];
const intervals: Function[] = [];
const g: any = {
  document: { getElementById: (id: string) => els[id], body: { addEventListener() {} } },
  navigator: {},
  window: { ReactNativeWebView: { postMessage: (s: string) => messages.push(JSON.parse(s)) } },
  setInterval: (f: Function) => intervals.push(f),
};
g.window.document = g.document;
new Function("window", "document", "navigator", "setInterval", script)(g.window, g.document, g.navigator, g.setInterval);
const cmd = (c: any) => new Function("window", scriptCommande(c))(g.window);

let ok = 0; const ko: string[] = [];
const same = (n: string, a: unknown, b: unknown) => (JSON.stringify(a) === JSON.stringify(b) ? ok++ : ko.push(`${n}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`));
const sha = (c: string) => c.repeat(64);
const f = (c: string, e: string) => `f/${sha(c)}.${e}`;
DUREES[f("a", "mp4")] = 7; DUREES[f("a", "m4a")] = 7; DUREES[f("b", "mp4")] = 21; DUREES[f("b", "m4a")] = 21; DUREES[f("c", "mp4")] = 10;
const tick = () => { for (const i of intervals) i(); };
/** Avance le temps : les deux pistes jouent, la vidéo dérive de `derive` s/s. */
function avancer(s: number, derive = 0) {
  for (let k = 0; k < s * 10; k++) {
    for (const m of [els.v0, els.v1, els.a0, els.a1]) {
      if (!m.paused && m.src) {
        m.currentTime += 0.1 * m.playbackRate * (m.id[0] === "v" ? 1 + derive : 1);
        if (m.currentTime >= m.duree) { m.currentTime = m.duree; m.paused = true; m.ended = true; m.emit("ended"); }
      }
    }
    tick();
  }
}
const vue = () => (els.v0.classList.has("vue") ? "v0" : els.v1.classList.has("vue") ? "v1" : null);

same("page prête", messages[0]?.type, "pret");
// Étape 1 et 2 téléchargées avec voix, étape 3 sans voix publiée et pas encore là.
cmd({ cmd: "liste", etapes: [{ video: f("a", "mp4"), voix: f("a", "m4a"), duree: 7 }, { video: f("b", "mp4"), voix: f("b", "m4a"), duree: 21 }, { video: null, voix: null, duree: 10 }] });
cmd({ cmd: "aller", etape: 0, t: 0, jouer: true });
same("étape 1 : vidéo muette, voix jouée", [els.v0.src, els.v0.muted, els.a0.src, els.v0.paused, els.a0.paused], [f("a", "mp4"), true, f("a", "m4a"), false, false]);
same("étape 2 préparée dans le second lecteur", [els.v1.src, els.a1.src, els.v1.paused], [f("b", "mp4"), f("b", "m4a"), true]);
avancer(3, 0.1); // la vidéo prend 10 % d avance
same("dérive rattrapée : écart sous 0,1 s", Math.abs(els.v0.currentTime - els.a0.currentTime) < 0.1, true);
avancer(4.5);
same("étape 2 enchaînée sans pause, sur l'autre lecteur", [vue(), els.v1.paused, els.a1.paused, els.v1.currentTime < 1], ["v1", false, false, true]);
const etat = messages.filter((m) => m.type === "etat").at(-1);
same("état envoyé : étape 2 en lecture", [etat.etape, etat.lecture], [1, true]);
avancer(21.5);
same("étape 3 pas encore là : attente", [els.attente.className, messages.filter((m) => m.type === "etat").at(-1).attente], ["on", true]);
// Le téléchargement de l'étape 3 finit : la page reprend seule.
cmd({ cmd: "liste", etapes: [{ video: f("a", "mp4"), voix: f("a", "m4a"), duree: 7 }, { video: f("b", "mp4"), voix: f("b", "m4a"), duree: 21 }, { video: f("c", "mp4"), voix: null, duree: 10 }] });
const l3 = [els.v0, els.v1].find((m) => m.src === f("c", "mp4"))!;
same("étape 3 reprise seule, avec ses effets (son de la vidéo)", [els.attente.className, l3.paused, l3.muted], ["", false, false]);
avancer(10.5);
same("fin de la notion signalée", messages.some((m) => m.type === "fin"), true);
// Pause / reprise, saut d'étape.
cmd({ cmd: "aller", etape: 1, t: 5, jouer: true });
const l2 = [0, 1].map((k) => ({ v: els["v" + k], a: els["a" + k] })).find((x) => x.v.src === f("b", "mp4"))!;
same("aller à l'étape 2 à 5 s", [l2.v.currentTime, l2.a.currentTime, l2.a.paused], [5, 5, false]);
cmd({ cmd: "pause" });
same("pause : les deux pistes arrêtées", [l2.v.paused, l2.a.paused], [true, true]);
// Une adresse qui n'est pas un fichier du dossier n'entre jamais.
cmd({ cmd: "liste", etapes: [{ video: "https://exemple.org/x.mp4", voix: null, duree: 3 }] });
cmd({ cmd: "aller", etape: 0, t: 0, jouer: true });
same("adresse étrangère refusée : attente", els.attente.className, "on");
// Plein écran couché : la page tourne l'image, puis la remet droite.
cmd({ cmd: "tourner", rotation: 90 });
same("tourner de 90°", g.document.body.className, "r90");
cmd({ cmd: "tourner", rotation: -90 });
same("tourner de -90°", g.document.body.className, "r-90");
cmd({ cmd: "tourner", rotation: 0 });
same("image droite", g.document.body.className, "");
same("le CSS couche la scène", /body\.r90 #scene\{[^}]*rotate\(90deg\)/.test(html) && /width:100vh;height:100vw/.test(html), true);

console.log(ko.length ? ko.join("\n") : `lecteur : ${ok} vérifications réussies`);
if (ko.length) process.exit(1);
