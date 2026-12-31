/**
 * Lecteur des vidéos par notion (sans React, testé par lib/videos.test.ts) :
 * une page HTML ouverte dans le WebView déjà présent dans l'appli, ce qui
 * évite tout module natif (livrable par une mise à jour EAS).
 *
 * Pour chaque étape, la page joue la vidéo (image, son coupé) et la voix (son
 * complet de l'étape) en même temps, depuis les fichiers du téléphone. La voix
 * sert d'horloge : la page compare les deux toutes les 100 ms et rattrape
 * l'image (vitesse ±8 %, ou saut si l'écart dépasse 0,3 s). Les étapes
 * s'enchaînent sans pause : la suivante est préparée dans un second lecteur
 * caché pendant que la première joue. Sans voix publiée, la vidéo se joue
 * seule avec ses effets. L'élève voit une seule vidéo.
 *
 * L'appli pilote la page avec window.bacup({ cmd, … }) ; la page répond par
 * postMessage (« pret », « etat », « fin », « erreur »).
 *
 * Les commandes (lecture, frise, attente) sont dessinées par l'appli au-dessus
 * de la page : la page ne montre que l'image. En plein écran, l'appli reste en
 * portrait (orientation fixée dans la build installée) : la page couche l'image
 * en la tournant en CSS, et l'appli tourne ses commandes de la même façon.
 */

export type EtapeLecteur = { video: string | null; voix: string | null; duree: number };

export type Commande =
  | { cmd: "liste"; etapes: EtapeLecteur[] }
  | { cmd: "aller"; etape: number; t: number; jouer: boolean }
  | { cmd: "pause" }
  | { cmd: "jouer" }
  /** Plein écran couché : la page tourne l'image d'un quart de tour (0 : droite). */
  | { cmd: "tourner"; rotation: 0 | 90 | -90 };

export type MessageLecteur =
  | { type: "pret" }
  | { type: "etat"; etape: number; t: number; lecture: boolean; attente: boolean }
  | { type: "fin" }
  | { type: "erreur"; etape: number; message: string };

export function lireMessageLecteur(data: string): MessageLecteur | null {
  try {
    const m = JSON.parse(data) as MessageLecteur;
    if (!m || typeof m !== "object") return null;
    if (m.type === "pret" || m.type === "fin") return m;
    if (m.type === "etat" && typeof m.etape === "number" && typeof m.t === "number") return m;
    if (m.type === "erreur" && typeof m.etape === "number") return { ...m, message: String(m.message ?? "") };
  } catch {
    // message étranger : ignoré
  }
  return null;
}

/** Le script à injecter pour envoyer une commande (JSON sûr dans du JavaScript). */
export function scriptCommande(c: Commande): string {
  const json = JSON.stringify(c).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `window.bacup && window.bacup(${json}); true;`;
}

/** Seuls des noms de fichiers du dossier des vidéos (« f/<sha256>.mp4 ») entrent dans la page. */
export const FICHIER_LECTEUR = /^f\/[0-9a-f]{64}\.(mp4|m4a)$/;

export function lecteurHtml(texteAttente: string): string {
  const attente = JSON.stringify(texteAttente).replace(/</g, "\\u003c");
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
  html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden;-webkit-user-select:none;user-select:none;}
  #scene{position:absolute;top:0;left:0;width:100%;height:100%;}
  body.r90 #scene,body.r-90 #scene{top:50%;left:50%;width:100vh;height:100vw;}
  body.r90 #scene{-webkit-transform:translate(-50%,-50%) rotate(90deg);transform:translate(-50%,-50%) rotate(90deg);}
  body.r-90 #scene{-webkit-transform:translate(-50%,-50%) rotate(-90deg);transform:translate(-50%,-50%) rotate(-90deg);}
  video{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain;background:#000;visibility:hidden;}
  video.vue{visibility:visible;}
  /* L'attente et l'avance sont dessinées par l'appli au-dessus de la page. */
  #attente{display:none;}
  #barre{display:none;}
</style></head>
<body>
<div id="scene">
<video id="v0" playsinline webkit-playsinline preload="auto" disablepictureinpicture></video>
<video id="v1" playsinline webkit-playsinline preload="auto" disablepictureinpicture></video>
</div>
<audio id="a0" preload="auto"></audio>
<audio id="a1" preload="auto"></audio>
<div id="attente"></div>
<div id="barre"></div>
<script>
(function(){
  var TEXTE = ${attente};
  var FICHIER = /^f\\/[0-9a-f]{64}\\.(mp4|m4a)$/;
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  var lecteurs = [0, 1].map(function (k) {
    return { v: document.getElementById("v" + k), a: document.getElementById("a" + k), etape: -1, voix: false };
  });
  var etapes = [], cur = 0, i = -1, veut = false, attente = false, dernier = "";
  var elAttente = document.getElementById("attente"), barre = document.getElementById("barre");

  function poster(m) { try { window.ReactNativeWebView.postMessage(JSON.stringify(m)); } catch (e) {} }
  function ok(s) { return typeof s === "string" && FICHIER.test(s); }
  function L() { return lecteurs[cur]; }
  function autre() { return lecteurs[1 - cur]; }
  function horloge(l) { return l.voix ? l.a : l.v; }
  function dispo(k) { var e = etapes[k]; return !!e && ok(e.video) && (e.voix === null || ok(e.voix)); }

  function charger(l, k) {
    var e = etapes[k];
    l.etape = k;
    l.voix = ok(e.voix);
    l.v.muted = l.voix;
    l.v.playbackRate = 1;
    if (l.v.getAttribute("src") !== e.video) { l.v.setAttribute("src", e.video); l.v.load(); }
    if (l.voix) { if (l.a.getAttribute("src") !== e.voix) { l.a.setAttribute("src", e.voix); l.a.load(); } }
    else { l.a.pause(); l.a.removeAttribute("src"); }
  }

  function montrer(l) {
    lecteurs.forEach(function (x) { if (x !== l) { x.v.classList.remove("vue"); x.v.pause(); x.a.pause(); } });
    l.v.classList.add("vue");
  }

  function demarrer(l, t) {
    try { l.v.currentTime = t; } catch (e) {}
    if (l.voix) { try { l.a.currentTime = t; } catch (e) {} }
    var p = [l.v.play()];
    if (l.voix) p.push(l.a.play());
    Promise.all(p.map(function (x) { return x && x.catch ? x : Promise.resolve(); })).catch(function (err) {
      poster({ type: "erreur", etape: i, message: String(err && err.message || err) });
    });
  }

  function arreter() { lecteurs.forEach(function (l) { l.v.pause(); l.a.pause(); }); }

  function setAttente(on) {
    attente = on;
    elAttente.textContent = on ? TEXTE.replace("{n}", String(i + 1)) : "";
    elAttente.className = on ? "on" : "";
  }

  /** Va à l'étape k, au temps t. */
  function aller(k, t, jouer) {
    if (k < 0 || k >= etapes.length) return;
    veut = jouer;
    i = k;
    if (!dispo(k)) { arreter(); setAttente(true); etat(true); return; }
    setAttente(false);
    var l = L();
    if (autre().etape === k) { cur = 1 - cur; l = L(); }
    else if (l.etape !== k) charger(l, k);
    montrer(l);
    if (jouer) demarrer(l, t);
    else { arreter(); try { l.v.currentTime = t; if (l.voix) l.a.currentTime = t; } catch (e) {} }
    preparerSuivante();
    etat(true);
  }

  function preparerSuivante() {
    var k = i + 1, o = autre();
    if (k < etapes.length && dispo(k) && o.etape !== k) charger(o, k);
  }

  function suivante() {
    if (i + 1 >= etapes.length) { veut = false; arreter(); etat(true); poster({ type: "fin" }); return; }
    aller(i + 1, 0, true);
  }

  function etat(force) {
    var l = L(), h = horloge(l);
    var t = i >= 0 && l.etape === i ? h.currentTime || 0 : 0;
    var lecture = veut && !attente && !h.paused;
    var cle = i + ":" + Math.floor(t * 4) + ":" + lecture + ":" + attente;
    var d = etapes[i] ? etapes[i].duree : 0;
    barre.style.width = d > 0 ? Math.min(100, (100 * t) / d) + "%" : "0";
    if (!force && cle === dernier) return;
    dernier = cle;
    poster({ type: "etat", etape: i, t: t, lecture: lecture, attente: attente });
  }

  // La voix est l'horloge : l'image la suit.
  setInterval(function () {
    var l = L();
    if (l.etape === i && l.voix && veut && !l.a.paused && !l.v.paused) {
      var d = l.v.currentTime - l.a.currentTime;
      if (Math.abs(d) > 0.3) { try { l.v.currentTime = l.a.currentTime; } catch (e) {} l.v.playbackRate = 1; }
      else if (Math.abs(d) > 0.04) l.v.playbackRate = d > 0 ? 0.92 : 1.08;
      else l.v.playbackRate = 1;
    }
    etat(false);
  }, 100);

  lecteurs.forEach(function (l) {
    function fini() { if (l === L() && l.etape === i && veut) suivante(); }
    l.v.addEventListener("ended", function () { if (!l.voix) fini(); });
    l.a.addEventListener("ended", fini);
    // Si l'une des deux pistes attend, l'autre l'attend aussi.
    function attend(x, y) {
      x.addEventListener("waiting", function () { if (l === L() && l.voix && veut) y.pause(); });
      x.addEventListener("playing", function () { if (l === L() && l.voix && veut && y.paused && !y.ended) { var p = y.play(); if (p && p.catch) p.catch(function () {}); } });
    }
    attend(l.v, l.a);
    attend(l.a, l.v);
    [l.v, l.a].forEach(function (m) {
      m.addEventListener("error", function () { if (l.etape >= 0) poster({ type: "erreur", etape: l.etape, message: "lecture impossible" }); });
    });
  });

  document.body.addEventListener("click", function () {
    if (attente) return;
    if (veut) { veut = false; arreter(); etat(true); }
    else { var l = L(); veut = true; demarrer(l, horloge(l).currentTime || 0); etat(true); }
  });

  window.bacup = function (c) {
    if (!c || typeof c !== "object") return;
    if (c.cmd === "liste" && Array.isArray(c.etapes)) {
      etapes = c.etapes.map(function (e) {
        return { video: ok(e.video) ? e.video : null, voix: e.voix === null ? null : ok(e.voix) ? e.voix : "", duree: +e.duree || 0 };
      });
      if (attente && dispo(i)) aller(i, 0, veut); else if (i >= 0) preparerSuivante();
    } else if (c.cmd === "aller") aller(c.etape | 0, Math.max(0, +c.t || 0), !!c.jouer);
    else if (c.cmd === "pause") { veut = false; arreter(); etat(true); }
    else if (c.cmd === "tourner") document.body.className = c.rotation === 90 ? "r90" : c.rotation === -90 ? "r-90" : "";
    else if (c.cmd === "jouer") { if (i < 0) aller(0, 0, true); else if (!attente) { var l = L(); veut = true; demarrer(l, horloge(l).currentTime || 0); etat(true); } else veut = true; }
  };
  poster({ type: "pret" });
})();
</script>
</body></html>`;
}
