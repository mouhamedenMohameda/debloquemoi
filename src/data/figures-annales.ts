/**
 * Figures des questions de tracé des annales, écrites et relues à la main.
 * Clé : id de l'exercice. `apres` : la question sous laquelle la figure
 * s'affiche (« 3.d », « B.2.c » quand le corrigé a des parties).
 * Format de `figure` : celui des blocs ```figure (voir src/lib/figure.ts).
 * Montrées aux élèves seulement avec FIGURES_ANNALES=on.
 */
import type { AnnaleFigure } from "@/lib/sub-questions";

export const FIGURES_ANNALES: Record<string, AnnaleFigure[]> = {
  "bac-c-2010-sc-math-ex4": [
    { apres: "II.4.c", figure: {"repere":{"xmin":-2,"xmax":2.5,"ymin":-2,"ymax":3.5},"courbes":[{"f":"x^2+x+1+ln(x+1)","nom":"(C)","de":-0.999,"a":1.5,"xnom":0.75},{"f":"x^2+x+1+ln(x+1)","nom":"(C')","de":-0.999,"a":1.5,"reciproque":true,"xnom":2}],"droites":[{"x":-1,"nom":"x=-1","pointille":true},{"a":0,"b":-1,"nom":"y=-1","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"segments":[{"de":[-0.4,0.2],"a":[0.4,1.8],"pointille":true},{"de":[-0.9,-0.743],"a":[-0.1,0.857],"pointille":true}],"points":[{"x":0,"y":1,"nom":""},{"x":-0.5,"y":0.057,"nom":""},{"x":-0.528,"y":0,"nom":"α"},{"x":1,"y":0,"nom":""},{"x":0,"y":-0.528,"nom":""},{"x":-0.809,"y":-0.809,"nom":"B"}]} },
  ],
  "bac-c-2010-sn-math-ex3": [
    { apres: "2.e", figure: {"repere":{"xmin":-0.5,"xmax":2.5,"ymin":-2,"ymax":1},"courbes":[{"f":"-0.75*x^2+x-0.5*x^2*ln(x)","nom":"(C)","de":0.0001,"a":2.5,"xnom":1.7}],"segments":[{"de":[0,0],"a":[0.7,0.7],"pointille":true},{"de":[0.35,0.424],"a":[0.95,0.424],"pointille":true}],"points":[{"x":0,"y":0,"nom":"O"},{"x":0.642,"y":0.424,"nom":"M"},{"x":1.193,"y":0,"nom":"β"}]} },
  ],
  "bac-c-2011-sc-math-ex3": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.6,"ymin":-0.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":0,"nom":"E"},{"x":2,"y":1,"nom":"F"},{"x":1,"y":2,"nom":"G"},{"x":0,"y":1,"nom":"H"}]} },
  ],
  "bac-c-2011-sn-math-ex3": [
    { apres: "1.c", figure: {"repere":{"xmin":-4,"xmax":4,"ymin":-2,"ymax":2},"courbes":[{"f":"(exp(x)-exp(-x))/(exp(x)+exp(-x))","nom":"(C)","xnom":2.2}],"droites":[{"a":0,"b":1,"nom":"y=1","pointille":true},{"a":0,"b":-1,"nom":"y=-1","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":0,"nom":"O"}]} },
  ],
  "bac-c-2011-sn-math-ex4": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[0,0],"a":[3,1.732],"pointille":true},{"de":[4,0],"a":[1,1.732],"pointille":true},{"de":[2,3.464],"a":[2,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":2,"y":1.155,"nom":"G"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"}]} },
  ],
  "bac-c-2012-sc-math-ex2": [
    { apres: "1.c", figure: {"repere":{"xmin":-0.5,"xmax":4,"ymin":-4.5,"ymax":3},"courbes":[{"f":"1/(x*ln(x))","de":0.001,"a":0.999},{"f":"1/(x*ln(x))","nom":"(C)","de":1.001,"a":4,"xnom":1.6}],"droites":[{"x":1,"nom":"x=1","pointille":true}],"segments":[{"de":[0.1,-2.718],"a":[0.65,-2.718],"pointille":true}],"points":[{"x":0.368,"y":-2.718,"nom":"S"}]} },
  ],
  "bac-c-2012-sc-math-ex4": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-2.6,"xmax":3.4,"ymin":-0.6,"ymax":3.3},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[-2,0],"a":[0,0]},{"de":[0,2],"a":[-2,2]},{"de":[-2,2],"a":[-2,0]},{"de":[0,2],"a":[2,0]},{"de":[2,0],"a":[2.732,2.732]},{"de":[2.732,2.732],"a":[0,2]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":-2,"y":2,"nom":"E"},{"x":-2,"y":0,"nom":"F"},{"x":2.732,"y":2.732,"nom":"G"},{"x":1,"y":1,"nom":"I"},{"x":-1,"y":1,"nom":"J"}]} },
  ],
  "bac-c-2012-sn-math-ex5": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.8,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[2,0],"a":[4,3.464],"pointille":true},{"de":[4,0],"a":[4,3.464],"pointille":true},{"de":[4,3.464],"a":[2,3.464],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":2,"y":1.155,"nom":"G"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"},{"x":4,"y":3.464,"nom":"E"}]} },
  ],
  "bac-c-2013-sc-math-ex4": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-2,"xmax":3.5,"ymin":-3.3,"ymax":3.3},"segments":[{"de":[-1.148,0],"a":[0,-2.772]},{"de":[0,-2.772],"a":[1.148,0]},{"de":[1.148,0],"a":[0,2.772]},{"de":[0,2.772],"a":[-1.148,0]},{"de":[-1.148,0],"a":[1.148,0],"pointille":true},{"de":[0,-2.772],"a":[0,2.772],"pointille":true},{"de":[0,0],"a":[2.772,0]},{"de":[2.772,0],"a":[2.772,2.772]},{"de":[2.772,2.772],"a":[0,2.772]}],"points":[{"x":-1.148,"y":0,"nom":"A"},{"x":0,"y":-2.772,"nom":"B"},{"x":1.148,"y":0,"nom":"C"},{"x":0,"y":2.772,"nom":"D"},{"x":0,"y":0,"nom":"O"},{"x":2.772,"y":0,"nom":"E"},{"x":2.772,"y":2.772,"nom":"F"}]} },
  ],
  "bac-c-2013-sn-math-ex3": [
    { apres: "1.c", figure: {"repere":{"xmin":-5,"xmax":4,"ymin":-2,"ymax":8.5},"courbes":[{"f":"(3-x)*exp(x)","nom":"(C)","xnom":-1.5}],"segments":[{"de":[1.2,7.389],"a":[2.8,7.389],"pointille":true}],"points":[{"x":0,"y":3,"nom":""},{"x":3,"y":0,"nom":""},{"x":2,"y":7.389,"nom":"S"}]} },
  ],
};
