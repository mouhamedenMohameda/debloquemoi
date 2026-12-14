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
  "bac-c-2013-sn-math-ex5": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.8,"ymin":-2.4,"ymax":2.5},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true},{"de":[2,0],"a":[2,-2],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":0,"nom":"I"},{"x":2,"y":1,"nom":"J"},{"x":1,"y":2,"nom":"K"},{"x":0,"y":1,"nom":"L"},{"x":2,"y":-2,"nom":"E"}]} },
  ],
  "bac-c-2014-sc-math-ex3": [
    { apres: "2.d", figure: {"repere":{"xmin":-0.5,"xmax":4,"ymin":-3,"ymax":2},"courbes":[{"f":"-x+1+(1+ln(x))/x","nom":"(C)","de":0.05,"a":4,"xnom":1.4}],"droites":[{"a":-1,"b":1,"nom":"y=1-x","pointille":true}],"segments":[{"de":[0.35,1.226],"a":[0.95,1.226],"pointille":true}],"points":[{"x":0.653,"y":1.226,"nom":"S"},{"x":0.368,"y":0.632,"nom":""}]} },
  ],
  "bac-c-2014-sc-math-ex4": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-2.2,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[3,1.732],"a":[1,-1.732],"pointille":true},{"de":[1,1.732],"a":[3,-1.732],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":2,"y":1.155,"nom":"O"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"},{"x":1,"y":-1.732,"nom":"D"},{"x":3,"y":-1.732,"nom":"E"}]} },
  ],
  "bac-c-2014-sn-math-ex2": [
    { apres: "1.b", figure: {"repere":{"xmin":-5,"xmax":2,"ymin":-1.5,"ymax":3},"courbes":[{"f":"x*exp(x)","nom":"(C)","xnom":0.7}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true}],"segments":[{"de":[-1.6,-0.368],"a":[-0.4,-0.368],"pointille":true}],"points":[{"x":0,"y":0,"nom":"O"},{"x":-1,"y":-0.368,"nom":"S"}]} },
  ],
  "bac-c-2014-sn-math-ex4": [
    { apres: "A.1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.6,"ymin":-0.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true},{"de":[2,0],"a":[0,1],"pointille":true},{"de":[0,0],"a":[1,2],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":2,"nom":"K"},{"x":0,"y":1,"nom":"L"},{"x":0.4,"y":0.8,"nom":"P"}]} },
  ],
  "bac-c-2015-sc-math-ex3": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[0,0],"a":[3,1.732],"pointille":true},{"de":[4,0],"a":[1,1.732],"pointille":true},{"de":[2,3.464],"a":[2,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":2,"y":1.155,"nom":"O"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"}]} },
    { apres: "4.b", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-0.6,"ymax":4},"courbes":[{"f":"1.732+1.732*sqrt(1-((x-2)/2)^2)","nom":"Γ","de":0,"a":4,"xnom":3.4,"couleur":2},{"f":"1.732-1.732*sqrt(1-((x-2)/2)^2)","de":0,"a":4,"couleur":2}],"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[0,1.732],"a":[4,1.732],"pointille":true},{"de":[2,3.464],"a":[2,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"},{"x":2,"y":1.732,"nom":"Ω"},{"x":4,"y":1.732,"nom":"V"},{"x":0,"y":1.732,"nom":"V'"}]} },
  ],
  "bac-c-2015-sc-math-ex4": [
    { apres: "1.b", figure: {"repere":{"xmin":-2.5,"xmax":5,"ymin":-2.5,"ymax":1.8},"courbes":[{"f":"(x+1)*exp(-x)","nom":"(C)","xnom":2}],"segments":[{"de":[-0.6,1],"a":[0.6,1],"pointille":true}],"points":[{"x":-1,"y":0,"nom":""},{"x":0,"y":1,"nom":"S"}]} },
  ],
  "bac-c-2015-sc-math-ex5": [
    { apres: "2.a", figure: {"repere":{"xmin":-1.5,"xmax":2.5,"ymin":-0.5,"ymax":3},"courbes":[{"f":"x*ln(x+1)","nom":"(C)","de":-0.9999,"a":2.5,"xnom":1.8}],"droites":[{"x":-1,"nom":"x=-1","pointille":true}],"points":[{"x":0,"y":0,"nom":"O"},{"x":1,"y":0.693,"nom":""}]} },
  ],
  "bac-c-2015-sn-math-ex2": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.6,"ymin":-0.5,"ymax":4.5},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,4]},{"de":[2,4],"a":[0,4]},{"de":[0,4],"a":[0,0]},{"de":[0,2],"a":[2,2],"pointille":true},{"de":[1,0],"a":[1,4],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":4,"nom":"C"},{"x":0,"y":4,"nom":"D"},{"x":1,"y":0,"nom":"I"},{"x":2,"y":2,"nom":"J"},{"x":1,"y":4,"nom":"K"},{"x":0,"y":2,"nom":"L"},{"x":1,"y":2,"nom":"O"}]} },
    { apres: "6.b", figure: {"axes":false,"repere":{"xmin":-1.6,"xmax":3,"ymin":-0.6,"ymax":4.6},"courbes":[{"f":"1-(x-2)^2/4","nom":"Γ","de":-0.6,"a":4.6,"reciproque":true,"xnom":-0.9}],"droites":[{"a":1,"b":0,"nom":"(AJ)","pointille":true},{"a":-1,"b":4,"nom":"(DJ)","pointille":true}],"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,4]},{"de":[2,4],"a":[0,4]},{"de":[0,4],"a":[0,0]},{"de":[0,2],"a":[2,2],"pointille":true},{"de":[1,0],"a":[1,4],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":4,"nom":"C"},{"x":0,"y":4,"nom":"D"},{"x":1,"y":0,"nom":"I"},{"x":2,"y":2,"nom":"J"},{"x":1,"y":4,"nom":"K"},{"x":0,"y":2,"nom":"L"},{"x":1,"y":2,"nom":"O"}]} },
  ],
  "bac-c-2015-sn-math-ex3": [
    { apres: "2.c", figure: {"repere":{"xmin":-3,"xmax":3,"ymin":-3,"ymax":3},"courbes":[{"f":"1/(1+exp(x))","nom":"(C)","xnom":-2.3},{"f":"1/(1+exp(x))","nom":"(C')","reciproque":true,"de":-3,"a":3,"xnom":0.85}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true},{"a":0,"b":1,"nom":"y=1","pointille":true},{"x":1,"nom":"x=1","pointille":true}],"points":[{"x":0,"y":0.5,"nom":"Ω"},{"x":0.5,"y":0,"nom":""},{"x":0.401,"y":0.401,"nom":""}]} },
  ],
};
