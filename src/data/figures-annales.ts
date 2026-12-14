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
  "bac-c-2015-sn-math-ex4": [
    { apres: "3.c", figure: {"repere":{"xmin":-3,"xmax":3.5,"ymin":-4,"ymax":6},"courbes":[{"f":"3*x-3+ln((x^2-4*x+5)/x^2)","de":-3,"a":-0.001},{"f":"3*x-3+ln((x^2-4*x+5)/x^2)","nom":"(C)","de":0.001,"a":3.5,"xnom":0.45}],"droites":[{"a":3,"b":-3,"nom":"D","pointille":true}],"segments":[{"de":[0.6,0.693],"a":[1.4,0.693],"pointille":true}],"points":[{"x":1,"y":0.693,"nom":""},{"x":1.25,"y":0.75,"nom":""},{"x":-0.341,"y":0,"nom":"α"}]} },
  ],
  "bac-c-2016-sc-math-ex1": [
    { apres: "4.b", figure: {"repere":{"xmin":-5,"xmax":5,"ymin":-5,"ymax":5},"courbes":[{"f":"-(x-1)^2/4","nom":"P","reciproque":true,"de":-5,"a":7,"xnom":-3},{"f":"x-6+4*sqrt(3-x)","nom":"P'","de":-5,"a":3,"couleur":1,"xnom":-4},{"f":"x-6-4*sqrt(3-x)","de":-5,"a":3,"couleur":1}],"droites":[{"x":1,"nom":"(BC)","pointille":true},{"a":-1,"b":4,"nom":"x+y=4","pointille":true},{"a":0,"b":1,"pointille":true},{"a":1,"b":-2,"pointille":true}],"points":[{"x":-1,"y":1,"nom":"A"},{"x":1,"y":-1,"nom":"B"},{"x":1,"y":3,"nom":"C"},{"x":0,"y":1,"nom":"S"},{"x":2,"y":0,"nom":"S'"}]} },
  ],
  "bac-c-2016-sc-math-ex4": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-1.6,"xmax":4.6,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[0,0],"a":[3,1.732],"pointille":true},{"de":[3,1.732],"a":[-1,1.732],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":2,"y":1.155,"nom":"G"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"},{"x":1.5,"y":0.866,"nom":"L"},{"x":-1,"y":1.732,"nom":"D"}]} },
  ],
  "bac-c-2016-sn-math-ex5": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-1.6,"xmax":2.6,"ymin":-0.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true},{"de":[0,1],"a":[0,2]},{"de":[0,2],"a":[-1,2]},{"de":[-1,2],"a":[-1,1]},{"de":[-1,1],"a":[0,1]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":0,"nom":"I"},{"x":2,"y":1,"nom":"J"},{"x":1,"y":2,"nom":"K"},{"x":0,"y":1,"nom":"L"},{"x":-1,"y":2,"nom":"E"},{"x":-1,"y":1,"nom":"F"}]} },
    { apres: "2.d", figure: {"axes":false,"repere":{"xmin":-2.6,"xmax":2.6,"ymin":-2.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,-2],"a":[2,0],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true},{"de":[0,2],"a":[-2,0],"pointille":true},{"de":[-2,0],"a":[0,-2],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":0,"y":-2,"nom":"D'"},{"x":-2,"y":0,"nom":"B'"}]} },
  ],
  "bac-c-2017-sc-math-ex3": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-0.6,"ymax":4.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,4]},{"de":[2,4],"a":[0,4]},{"de":[0,4],"a":[0,0]},{"de":[0,2],"a":[2,2],"pointille":true},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[4,0]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":4,"nom":"C"},{"x":0,"y":4,"nom":"D"},{"x":2,"y":2,"nom":"E"},{"x":0,"y":2,"nom":"F"},{"x":1,"y":1,"nom":"O"},{"x":4,"y":0,"nom":"I"}]} },
    { apres: "3.c", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":5,"ymin":-0.6,"ymax":4.6},"cercles":[{"c":[1,2],"r":1,"nom":"Γ1"},{"c":[3,1],"r":1.414,"nom":"Γ2"}],"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,4]},{"de":[2,4],"a":[0,4]},{"de":[0,4],"a":[0,0]},{"de":[0,2],"a":[2,2],"pointille":true},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[4,0]},{"de":[0.5,2.866],"a":[4.366,0.634]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":4,"nom":"C"},{"x":0,"y":4,"nom":"D"},{"x":2,"y":2,"nom":"E"},{"x":0,"y":2,"nom":"F"},{"x":1,"y":1,"nom":"O"},{"x":4,"y":0,"nom":"I"},{"x":1.6,"y":1.2,"nom":"Ω"},{"x":0.5,"y":2.866,"nom":"M"},{"x":4.366,"y":0.634,"nom":"M'"}]} },
  ],
  "bac-c-2017-sn-math-ex2": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":8.6,"ymin":-1.4,"ymax":4.2},"cercles":[{"c":[2,1.155],"r":2.309,"nom":"Γ"}],"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[4,0],"a":[8,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":3,"y":1.732,"nom":"I"},{"x":1,"y":1.732,"nom":"J"},{"x":2,"y":0,"nom":"K"},{"x":8,"y":0,"nom":"A'"},{"x":2,"y":1.155,"nom":"G"}]} },
  ],
  "bac-c-2018-sc-math-ex3": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.6,"ymin":-1.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[0,-1]},{"de":[0,-1],"a":[1,-1]},{"de":[1,-1],"a":[1,0]},{"de":[1,0],"a":[0,0]},{"de":[0,0],"a":[2,2],"pointille":true},{"de":[2,0],"a":[0,2],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":0,"nom":"G"},{"x":0,"y":-1,"nom":"E"},{"x":1,"y":-1,"nom":"F"}]} },
    { apres: "4.d", figure: {"axes":false,"repere":{"xmin":-2,"xmax":4,"ymin":-1.8,"ymax":2.4},"courbes":[{"f":"sqrt(1+1.125*(x-1)^2)/3","nom":"Γ","couleur":2,"xnom":3.2},{"f":"-sqrt(1+1.125*(x-1)^2)/3","couleur":2}],"droites":[{"a":0.354,"b":-0.354,"pointille":true},{"a":-0.354,"b":0.354,"pointille":true}],"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2,2]},{"de":[2,2],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[0,-1]},{"de":[0,-1],"a":[1,-1]},{"de":[1,-1],"a":[1,0]},{"de":[1,0],"a":[0,0]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2,"y":2,"nom":"C"},{"x":0,"y":2,"nom":"D"},{"x":1,"y":1,"nom":"O"},{"x":1,"y":0,"nom":"G"},{"x":0,"y":-1,"nom":"E"},{"x":1,"y":-1,"nom":"F"},{"x":1,"y":-0.333,"nom":"J"},{"x":1,"y":0.333,"nom":"J'"}]} },
  ],
  "bac-c-2018-sc-math-ex4": [
    { apres: "A.1.c", figure: {"repere":{"xmin":-4,"xmax":4,"ymin":-1,"ymax":4.5},"courbes":[{"f":"-x+2*ln(1+exp(x))","nom":"(C)","xnom":2.2}],"droites":[{"a":1,"b":0,"nom":"D : y=x","pointille":true},{"a":-1,"b":0,"nom":"D' : y=-x","pointille":true}],"segments":[{"de":[-0.7,1.386],"a":[0.7,1.386],"pointille":true}],"points":[{"x":0,"y":1.386,"nom":""}]} },
    { apres: "A.2.b", figure: {"repere":{"xmin":-0.5,"xmax":5,"ymin":-0.5,"ymax":5},"courbes":[{"f":"-x+2*ln(1+exp(x))","nom":"(C)","de":0,"a":5,"xnom":3.3},{"f":"-x+2*ln(1+exp(x))","nom":"(C')","de":0,"a":5,"reciproque":true,"xnom":3.6}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":1.386,"nom":""},{"x":1.386,"y":0,"nom":""}]} },
  ],
  "bac-c-2018-sn-math-ex3": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-1.2,"xmax":3.2,"ymin":-2.5,"ymax":1.9},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[2.707,0.707]},{"de":[2.707,0.707],"a":[0.707,0.707]},{"de":[0.707,0.707],"a":[0,0]},{"de":[0,0],"a":[0,-2]},{"de":[0,-2],"a":[2,-2]},{"de":[2,-2],"a":[2,0]},{"de":[0.707,0.707],"a":[0,1.414]},{"de":[0,1.414],"a":[-0.707,0.707]},{"de":[-0.707,0.707],"a":[0,0]},{"de":[2,-2],"a":[2.707,0.707],"pointille":true},{"de":[2.707,0.707],"a":[0,1.414],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":2.707,"y":0.707,"nom":"C"},{"x":0.707,"y":0.707,"nom":"D"},{"x":0,"y":-2,"nom":"F"},{"x":2,"y":-2,"nom":"E"},{"x":0,"y":1.414,"nom":"G"},{"x":-0.707,"y":0.707,"nom":"H"},{"x":2.354,"y":-0.646,"nom":"I"},{"x":1.354,"y":1.061,"nom":"J"},{"x":0,"y":0.707,"nom":"K"}]} },
  ],
  "bac-c-2018-sn-math-ex4": [
    { apres: "3.d", figure: {"repere":{"xmin":-3,"xmax":1,"ymin":-3,"ymax":1.5},"courbes":[{"f":"e^(4x)-2e^(2x)","nom":"(C)","xnom":-2},{"f":"0.5ln(1-sqrt(1+x))","nom":"(C')","de":-1,"a":0,"xnom":-0.12}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true}],"segments":[{"de":[-0.6,-1],"a":[0.6,-1],"pointille":true},{"de":[-1,0],"a":[-1,-0.6],"pointille":true}],"points":[{"x":0,"y":-1,"nom":"A"},{"x":-0.553,"y":-0.553,"nom":"B"},{"x":-1,"y":0,"nom":"A'"}]} },
  ],
  "bac-c-2019-sn-math-ex4": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":5.4,"ymin":-3.6,"ymax":4},"segments":[{"de":[0,0],"a":[4,0]},{"de":[4,0],"a":[2,3.464]},{"de":[2,3.464],"a":[0,0]},{"de":[0,0],"a":[1.732,-3]},{"de":[1.732,-3],"a":[4.732,-1.268]},{"de":[4.732,-1.268],"a":[3,1.732]},{"de":[3,1.732],"a":[0,0]}],"points":[{"x":0,"y":0,"nom":"A"},{"x":4,"y":0,"nom":"B"},{"x":2,"y":3.464,"nom":"C"},{"x":3,"y":1.732,"nom":"D"},{"x":1,"y":1.732,"nom":"E"},{"x":2,"y":0,"nom":"F"},{"x":1.732,"y":-3,"nom":"G"},{"x":4.732,"y":-1.268,"nom":"H"},{"x":2.366,"y":-0.634,"nom":"O"},{"x":1.5,"y":2.598,"nom":"I"},{"x":3.232,"y":-2.134,"nom":"J"},{"x":1.5,"y":0.866,"nom":"K"}]} },
  ],
  "bac-c-2020-sc-math-ex2": [
    { apres: "3.c", figure: {"repere":{"xmin":-1.5,"xmax":3,"ymin":-1.5,"ymax":3},"courbes":[{"f":"2*x-exp(-x^2)","nom":"(C)","de":0,"a":3,"xnom":1.2},{"f":"2*x-exp(-x^2)","nom":"(C')","de":0,"a":3,"reciproque":true,"xnom":2.4}],"droites":[{"a":2,"b":0,"nom":"D","pointille":true},{"a":2,"b":-1,"nom":"T","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":-1,"nom":""},{"x":0.419,"y":0,"nom":"α"},{"x":-1,"y":0,"nom":""},{"x":0,"y":0.419,"nom":""}]} },
  ],
  "bac-c-2021-sn-math-ex4": [
    { apres: "5", figure: {"repere":{"xmin":-2,"xmax":3.5,"ymin":-2,"ymax":3.5},"courbes":[{"f":"1+(x+1)*ln(x+1)-(ln(x+1))^2","nom":"(C)","de":-0.9999,"a":3.5,"xnom":2.2},{"f":"1+(x+1)*ln(x+1)-(ln(x+1))^2","nom":"(C')","de":-0.9999,"a":3.5,"reciproque":true,"xnom":2.9}],"droites":[{"a":1,"b":0,"nom":"Δ","pointille":true},{"x":-1,"nom":"x=-1","pointille":true},{"a":0,"b":-1,"nom":"y=-1","pointille":true}],"points":[{"x":0,"y":1,"nom":""},{"x":1,"y":0,"nom":""},{"x":-0.683,"y":-0.683,"nom":""}]} },
  ],
  "bac-c-2022-sc-math-ex3": [
    { apres: "1.a", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":4.6,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[3,1.732]},{"de":[3,1.732],"a":[1,1.732]},{"de":[1,1.732],"a":[0,0]},{"de":[2,0],"a":[4,0],"pointille":true},{"de":[1,1.732],"a":[2,3.464],"pointille":true},{"de":[2,0],"a":[1,1.732],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":3,"y":1.732,"nom":"C"},{"x":1,"y":1.732,"nom":"D"},{"x":4,"y":0,"nom":"E"},{"x":2,"y":3.464,"nom":"F"}]} },
  ],
  "bac-c-2022-sc-math-ex5": [
    { apres: "1.e", figure: {"repere":{"xmin":-3,"xmax":1.5,"ymin":-3,"ymax":1.5},"courbes":[{"f":"(1-x)^2*ln(x)","nom":"Γ","de":0.001,"a":1,"xnom":0.3},{"f":"(1-x)^2*ln(x)","nom":"Γ'","de":0.001,"a":1,"reciproque":true,"xnom":-2.2}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true}],"segments":[{"de":[0.6,0],"a":[1.3,0],"pointille":true},{"de":[0,0.6],"a":[0,1.3],"pointille":true}],"points":[{"x":1,"y":0,"nom":""},{"x":0,"y":1,"nom":""}]} },
  ],
  "bac-c-2022-sn-math-ex3": [
    { apres: "1", figure: {"repere":{"xmin":-0.4,"xmax":1.4,"ymin":-0.3,"ymax":1.1},"segments":[{"de":[0,0],"a":[1,0]},{"de":[1,0],"a":[0.5,0.866]},{"de":[0.5,0.866],"a":[0,0]},{"de":[0.5,0.289],"a":[0,0.577],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":1,"y":0,"nom":"B"},{"x":0.5,"y":0.866,"nom":"C"},{"x":0.5,"y":0.289,"nom":"O"},{"x":0,"y":0.577,"nom":"D"},{"x":0.5,"y":0,"nom":"I"},{"x":0.75,"y":0.433,"nom":"J"},{"x":0.25,"y":0.433,"nom":"K"}],"axes":false} },
  ],
  "bac-c-2023-sn-math-ex2": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-1.6,"xmax":3.6,"ymin":-0.6,"ymax":4},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[3,1.732]},{"de":[3,1.732],"a":[2,3.464]},{"de":[2,3.464],"a":[0,3.464]},{"de":[0,3.464],"a":[-1,1.732]},{"de":[-1,1.732],"a":[0,0]},{"de":[0,0],"a":[2,3.464],"pointille":true},{"de":[2,0],"a":[2,3.464],"pointille":true},{"de":[1,1.732],"a":[2,0],"pointille":true},{"de":[1,1.732],"a":[3,1.732],"pointille":true},{"de":[1,1.732],"a":[0,3.464],"pointille":true},{"de":[1,1.732],"a":[-1,1.732],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":3,"y":1.732,"nom":"C"},{"x":2,"y":3.464,"nom":"D"},{"x":0,"y":3.464,"nom":"E"},{"x":-1,"y":1.732,"nom":"F"},{"x":1,"y":1.732,"nom":"O"},{"x":1.5,"y":0.866,"nom":"G"},{"x":2.0,"y":1.732,"nom":"H"},{"x":1.5,"y":2.598,"nom":"I"},{"x":0.5,"y":2.598,"nom":"J"},{"x":0.0,"y":1.732,"nom":"K"}]} },
  ],
  "bac-c-2023-sn-math-ex5": [
    { apres: "2.c", figure: {"repere":{"xmin":-5,"xmax":5,"ymin":-1,"ymax":2},"courbes":[{"f":"1/(1+e^x)","nom":"Γ"}],"droites":[{"a":0,"b":1,"nom":"y=1","pointille":true},{"a":-0.25,"b":0.5,"nom":"(T)","pointille":true}],"points":[{"x":0,"y":0.5,"nom":"I"}]} },
  ],
  "bac-c-2024-sc-math-ex3": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":2.6,"ymin":-0.6,"ymax":2.6},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[1,0],"pointille":true},{"de":[1,0],"a":[1,1],"pointille":true},{"de":[1,1],"a":[0,1],"pointille":true},{"de":[0,1],"a":[0,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":0,"y":2,"nom":"C"},{"x":1,"y":1,"nom":"I"},{"x":0,"y":1,"nom":"J"},{"x":1,"y":0,"nom":"K"}]} },
    { apres: "3.c", figure: {"axes":false,"repere":{"xmin":-0.8,"xmax":2.6,"ymin":-1.2,"ymax":2.6},"cercles":[{"c":[0,0.5],"r":0.5},{"c":[1,0],"r":1}],"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[1,0],"pointille":true},{"de":[1,0],"a":[1,1],"pointille":true},{"de":[1,1],"a":[0,1],"pointille":true},{"de":[0,1],"a":[0,0],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":0,"y":2,"nom":"C"},{"x":1,"y":1,"nom":"I"},{"x":0,"y":1,"nom":"J"},{"x":1,"y":0,"nom":"K"},{"x":0.4,"y":0.8,"nom":"Ω"}]} },
  ],
  "bac-c-2024-sn-math-ex5": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.6,"xmax":3.6,"ymin":-3,"ymax":3},"cercles":[{"c":[1.5,0.866],"r":1.732,"nom":"Γ"}],"segments":[{"de":[0,0],"a":[1.5,-2.598]},{"de":[1.5,-2.598],"a":[1.5,2.598]},{"de":[1.5,2.598],"a":[0,0]},{"de":[0,0],"a":[3,0],"pointille":true},{"de":[1.5,-2.598],"a":[3,0],"pointille":true},{"de":[3,0],"a":[1.5,2.598],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":1.5,"y":-2.598,"nom":"B"},{"x":1.5,"y":2.598,"nom":"C"},{"x":1.5,"y":0,"nom":"I"},{"x":3,"y":0,"nom":"D"},{"x":2.25,"y":1.299,"nom":"J"},{"x":0.75,"y":1.299,"nom":"K"},{"x":2.625,"y":0.65,"nom":"L"}]} },
  ],
  "bac-c-2025-sn-math-ex3": [
    { apres: "1", figure: {"axes":false,"repere":{"xmin":-0.4,"xmax":2.4,"ymin":-0.4,"ymax":2.4},"segments":[{"de":[0,0],"a":[2,0]},{"de":[2,0],"a":[0,2]},{"de":[0,2],"a":[0,0]},{"de":[0,0],"a":[1,1],"pointille":true}],"points":[{"x":0,"y":0,"nom":"A"},{"x":2,"y":0,"nom":"B"},{"x":0,"y":2,"nom":"C"},{"x":1,"y":1,"nom":"I"},{"x":0.5,"y":0.5,"nom":"J"},{"x":1,"y":0,"nom":"K"},{"x":1.5,"y":0.5,"nom":"L"},{"x":0,"y":1,"nom":"M"}]} },
  ],
  "bac-d-2010-sc-math-ex3": [
    { apres: "4.c", figure: {"repere":{"xmin":-0.5,"xmax":6,"ymin":-0.5,"ymax":6},"courbes":[{"f":"1/x+ln(x)","nom":"(C)","de":0.15,"a":6,"xnom":4.5},{"f":"1/x+ln(x)","nom":"(C')","de":1.0001,"a":6,"reciproque":true,"xnom":1.7}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true},{"x":1,"pointille":true}],"points":[{"x":1,"y":1,"nom":""},{"x":2.718,"y":1.368,"nom":""},{"x":1.368,"y":2.718,"nom":""}]} },
  ],
  "bac-d-2010-sc-math-ex4": [
    { apres: "4.b", figure: {"repere":{"xmin":-4,"xmax":5,"ymin":-3,"ymax":5},"courbes":[{"f":"exp(x)/(exp(x)-1)","nom":"(C)","de":-4,"a":-0.12,"xnom":-2.5},{"f":"exp(x)/(exp(x)-1)","de":0.18,"a":5},{"f":"exp(x)/(exp(x)-1)","nom":"(C')","de":0.18,"a":5,"reciproque":true,"xnom":3.5}],"droites":[{"x":0,"pointille":true},{"a":0,"b":1,"nom":"y=1","pointille":true},{"x":1,"nom":"x=1","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":0.5,"nom":"Ω"}]} },
  ],
  "bac-d-2010-sn-math-ex4": [
    { apres: "5", figure: {"repere":{"xmin":-5,"xmax":4,"ymin":-5,"ymax":4},"courbes":[{"f":"x+2+exp(x)","nom":"(C)","de":-5,"a":1.2,"xnom":0.6},{"f":"x+2+exp(x)","nom":"(C')","de":-5,"a":1.2,"reciproque":true,"xnom":1.5}],"droites":[{"a":1,"b":2,"nom":"y=x+2","pointille":true},{"a":1,"b":-2,"nom":"y=x-2","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":3,"nom":""},{"x":-2.12,"y":0,"nom":"α"},{"x":3,"y":0,"nom":""},{"x":0,"y":-2.12,"nom":""}]} },
    { apres: "8.c", figure: {"repere":{"xmin":-3,"xmax":4,"ymin":-3,"ymax":4},"courbes":[{"f":"ln(x+2+exp(x))","nom":"(Γ)","de":-2.12,"a":4,"xnom":2.5}],"droites":[{"x":-2.12,"nom":"x=α","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":1.099,"nom":""},{"x":-1.278,"y":0,"nom":""}]} },
  ],
  "bac-d-2012-sc-math-ex3": [
    { apres: "6.a", figure: {"repere":{"xmin":-2.5,"xmax":7,"ymin":-2.5,"ymax":6},"courbes":[{"f":"x-2-2*ln(x)","nom":"(C)","de":0.02,"a":7,"xnom":6.2},{"f":"x-2-2*ln(x)","nom":"(C')","de":0.02,"a":2,"reciproque":true,"xnom":4}],"droites":[{"x":0,"pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":2,"y":-1.386,"nom":""},{"x":0.464,"y":0,"nom":"α"},{"x":5.357,"y":0,"nom":"β"},{"x":-1.386,"y":2,"nom":""},{"x":0,"y":0.464,"nom":""}]} },
  ],
  "bac-d-2012-sn-math-ex3": [
    { apres: "3.b", figure: {"repere":{"xmin":-2,"xmax":2,"ymin":-2.5,"ymax":4},"courbes":[{"f":"exp(-2*x-1)+3*x-1","nom":"(C)","de":-1.62,"a":2,"xnom":-1.5}],"droites":[{"a":3,"b":-1,"nom":"y=3x-1","pointille":true}],"points":[{"x":-0.703,"y":-1.608,"nom":""},{"x":-1.292,"y":0,"nom":"α"},{"x":0.261,"y":0,"nom":"β"},{"x":0,"y":-0.632,"nom":""}]} },
  ],
  "bac-d-2012-sn-math-ex4": [
    { apres: "5.b", figure: {"repere":{"xmin":-1.5,"xmax":6.5,"ymin":-3,"ymax":2.5},"courbes":[{"f":"(2*x+1)/(x+1)-ln(x+1)","nom":"(C)","de":-0.93,"a":6.5,"xnom":4.5}],"droites":[{"x":-1,"nom":"x=-1","pointille":true},{"a":0,"b":1,"nom":"y=1","pointille":true},{"a":-0.25,"b":1.057,"nom":"(T)","pointille":true}],"points":[{"x":0,"y":1,"nom":""},{"x":1,"y":0.807,"nom":"A"},{"x":-0.682,"y":0,"nom":"α"},{"x":5.305,"y":0,"nom":"β"}]} },
  ],
  "bac-d-2013-sc-math-ex3": [
    { apres: "3.c", figure: {"repere":{"xmin":-1.5,"xmax":5,"ymin":-5,"ymax":4},"courbes":[{"f":"x-2+ln(x+1)","nom":"(C)","de":-0.995,"a":5,"xnom":3.5}],"droites":[{"x":-1,"nom":"x=-1","pointille":true}],"points":[{"x":0,"y":-2,"nom":""},{"x":1.208,"y":0,"nom":"α"}]} },
  ],
  "bac-d-2013-sc-math-ex4": [
    { apres: "5.b", figure: {"repere":{"xmin":-7,"xmax":2,"ymin":-9,"ymax":3},"courbes":[{"f":"x-3+(2*x+1)*exp(x+1)","nom":"(C)","de":-7,"a":0.9,"xnom":0.5}],"droites":[{"a":1,"b":-3,"nom":"D","pointille":true},{"a":1,"b":-4.213,"nom":"T","pointille":true}],"points":[{"x":-1.5,"y":-5.713,"nom":"A"},{"x":-0.5,"y":-3.5,"nom":""},{"x":0.03,"y":0,"nom":"α"}]} },
  ],
  "bac-d-2013-sn-math-ex4": [
    { apres: "B.3.c", figure: {"repere":{"xmin":-0.5,"xmax":5,"ymin":-2,"ymax":4},"courbes":[{"f":"x-2+(1-ln(x))/x^2","nom":"Γ","de":0.45,"a":5,"xnom":0.62}],"droites":[{"x":0,"pointille":true},{"a":1,"b":-2,"nom":"Δ","pointille":true},{"a":-2,"b":2,"nom":"T","pointille":true}],"points":[{"x":1,"y":0,"nom":"A"},{"x":1.901,"y":0,"nom":"β"},{"x":2.718,"y":0.718,"nom":""},{"x":1.341,"y":-0.266,"nom":""}]} },
  ],
  "bac-d-2015-sc-math-ex3": [
    { apres: "5.b", figure: {"repere":{"xmin":-5,"xmax":2,"ymin":-3,"ymax":5},"courbes":[{"f":"x+2+(2*x-1)*exp(x)","nom":"(C)","de":-5,"a":1.05,"xnom":0.85}],"droites":[{"a":1,"b":2,"nom":"D","pointille":true},{"a":1,"b":0.787,"nom":"T","pointille":true}],"points":[{"x":-0.5,"y":0.287,"nom":"A"},{"x":0.5,"y":2.5,"nom":""},{"x":0,"y":1,"nom":""},{"x":-0.844,"y":0,"nom":"α"}]} },
  ],
  "bac-d-2015-sc-math-ex4": [
    { apres: "B.3.b", figure: {"repere":{"xmin":-0.5,"xmax":3,"ymin":-1,"ymax":5},"courbes":[{"f":"2*x-(1+ln(x))/x","nom":"(C)","de":0.13,"a":3,"xnom":2.3}],"droites":[{"x":0,"pointille":true},{"a":2,"b":0,"nom":"(Δ)","pointille":true},{"a":-5.389,"b":2.718,"nom":"(T)","pointille":true}],"points":[{"x":0.368,"y":0.736,"nom":""},{"x":0.548,"y":0.369,"nom":""}]} },
  ],
  "bac-d-2016-sn-math-ex3": [
    { apres: "4.b", figure: {"repere":{"xmin":-2,"xmax":5,"ymin":-5,"ymax":4},"courbes":[{"f":"x-1+x*exp(-x)","nom":"(C)","de":-1.6,"a":5,"xnom":3.5}],"droites":[{"a":1,"b":-1,"nom":"(Δ)","pointille":true},{"a":1,"b":-0.632,"nom":"T","pointille":true}],"points":[{"x":1,"y":0.368,"nom":"A"},{"x":0,"y":-1,"nom":""}]} },
  ],
  "bac-d-2016-sn-math-ex4": [
    { apres: "B.3.c", figure: {"repere":{"xmin":-0.5,"xmax":4,"ymin":-1,"ymax":3.5},"courbes":[{"f":"x-1-2*ln(x)/x^2","nom":"(C)","de":0.55,"a":4,"xnom":0.62}],"droites":[{"x":0,"pointille":true},{"a":1,"b":-1,"nom":"Δ","pointille":true},{"a":-1,"b":1,"nom":"T","pointille":true}],"points":[{"x":1,"y":0,"nom":"A"},{"x":1.318,"y":0,"nom":"B"},{"x":1.171,"y":-0.059,"nom":""}]} },
  ],
  "bac-d-2017-sc-math-ex3": [
    { apres: "3.c", figure: {"repere":{"xmin":-3,"xmax":3.5,"ymin":-3,"ymax":7},"courbes":[{"f":"(x+2)*(1+exp(-x))","nom":"(C)","de":-2.45,"a":3.5,"xnom":2.6}],"droites":[{"a":1,"b":2,"nom":"D","pointille":true},{"a":1,"b":4.718,"nom":"T","pointille":true}],"points":[{"x":-1,"y":3.718,"nom":"A"},{"x":-2,"y":0,"nom":""},{"x":0,"y":4,"nom":""}]} },
  ],
  "bac-d-2017-sc-math-ex4": [
    { apres: "6.b", figure: {"repere":{"xmin":-4,"xmax":6,"ymin":-4,"ymax":6},"courbes":[{"f":"(2*x-1+ln(x))/(x-1)","nom":"(C)","de":0.015,"a":0.9,"xnom":0.5},{"f":"(2*x-1+ln(x))/(x-1)","de":1.1,"a":6},{"f":"(2*x-1+ln(x))/(x-1)","nom":"(C')","de":0.0005,"a":0.9,"reciproque":true,"xnom":4.5}],"droites":[{"x":0,"pointille":true},{"x":1,"nom":"x=1","pointille":true},{"a":0,"b":2,"nom":"(Δ)","pointille":true},{"a":0,"b":1,"nom":"y=1","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0.368,"y":2,"nom":""},{"x":0.687,"y":0,"nom":"A"}]} },
  ],
  "bac-d-2017-sn-math-ex3": [
    { apres: "3.b", figure: {"repere":{"xmin":-2.5,"xmax":2.5,"ymin":-2,"ymax":4},"courbes":[{"f":"exp(-x)+2*x-2","nom":"(C)","de":-2.3,"a":2.5,"xnom":-2}],"droites":[{"a":2,"b":-2,"nom":"y=2x-2","pointille":true}],"points":[{"x":-0.693,"y":-1.386,"nom":""},{"x":-1.678,"y":0,"nom":"α"},{"x":0.768,"y":0,"nom":"β"},{"x":0,"y":-1,"nom":""}]} },
  ],
  "bac-d-2017-sn-math-ex4": [
    { apres: "4.a", figure: {"repere":{"xmin":-0.5,"xmax":9,"ymin":-4,"ymax":5},"courbes":[{"f":"(2-2*x)*(ln(x)-2)","nom":"Γ","de":0.03,"a":9,"xnom":6}],"droites":[{"x":0,"pointille":true},{"a":4,"b":-4,"nom":"T","pointille":true}],"points":[{"x":1,"y":0,"nom":"A"},{"x":7.389,"y":0,"nom":"B"},{"x":3.591,"y":3.739,"nom":""}]} },
  ],
  "bac-d-2018-sc-math-ex3": [
    { apres: "4.b", figure: {"repere":{"xmin":-5,"xmax":3,"ymin":-5,"ymax":3},"courbes":[{"f":"x+2-exp(x)","nom":"Γ","de":-5,"a":2.3,"xnom":1.6},{"f":"x+2-exp(x)","nom":"Γ'","de":-5,"a":0,"reciproque":true,"xnom":-1.5}],"droites":[{"a":1,"b":2,"nom":"D","pointille":true},{"a":-1,"b":1.386,"nom":"T","pointille":true},{"a":1,"b":-2,"nom":"y=x-2","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":1,"nom":""},{"x":-1.841,"y":0,"nom":"α"},{"x":1.146,"y":0,"nom":"β"},{"x":0.693,"y":0.693,"nom":"A"},{"x":1,"y":0,"nom":""},{"x":0,"y":-1.841,"nom":""}]} },
  ],
  "bac-d-2018-sc-math-ex4": [
    { apres: "B.3.b", figure: {"repere":{"xmin":-0.3,"xmax":6,"ymin":-2,"ymax":1.2},"courbes":[{"f":"(x-1+ln(x))/x^2","nom":"(C)","de":0.6,"a":6,"xnom":4.5}],"droites":[{"x":0,"pointille":true},{"a":2,"b":-2,"nom":"T","pointille":true}],"points":[{"x":1,"y":0,"nom":""},{"x":1.812,"y":0.428,"nom":""}]} },
  ],
  "bac-d-2018-sn-math-ex3": [
    { apres: "3.c", figure: {"repere":{"xmin":-1.5,"xmax":4.5,"ymin":-5,"ymax":7},"courbes":[{"f":"2*x-1+2*x*exp(-x)","nom":"(C)","de":-0.9,"a":4.5,"xnom":3.8}],"droites":[{"a":2,"b":-1,"nom":"D","pointille":true},{"a":2,"b":-0.264,"nom":"T","pointille":true}],"points":[{"x":1,"y":1.736,"nom":"B"},{"x":2,"y":3.541,"nom":"A"},{"x":0,"y":-1,"nom":""},{"x":0.285,"y":0,"nom":"α"}]} },
  ],
  "bac-d-2018-sn-math-ex4": [
    { apres: "3.d", figure: {"repere":{"xmin":-0.5,"xmax":7,"ymin":-0.5,"ymax":7},"courbes":[{"f":"2/x+1+ln(x)","nom":"(C)","de":0.3,"a":7,"xnom":6},{"f":"2/x+1+ln(x)","nom":"(C')","de":0.15,"a":2,"reciproque":true,"xnom":5}],"droites":[{"x":0,"pointille":true},{"a":-1,"b":4,"nom":"T","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":2,"y":2.693,"nom":""},{"x":1,"y":3,"nom":""},{"x":2.693,"y":2,"nom":""}]} },
  ],
  "bac-d-2019-sc-math-ex3": [
    { apres: "4", figure: {"repere":{"xmin":-1.5,"xmax":3,"ymin":-1.5,"ymax":3},"courbes":[{"f":"(x+1)^2*ln(x+1)-(x+1)","nom":"(C)","de":-0.9995,"a":1.45,"xnom":1.2},{"f":"(x+1)^2*ln(x+1)-(x+1)","nom":"(C')","de":0,"a":1.45,"reciproque":true,"xnom":2.3}],"droites":[{"a":1,"b":0,"nom":"y=x","pointille":true}],"segments":[{"de":[-1,0],"a":[-0.6,-0.4],"pointille":true}],"points":[{"x":-1,"y":0,"nom":""},{"x":0,"y":-1,"nom":""},{"x":0.763,"y":0,"nom":"α"},{"x":0,"y":0.763,"nom":""}]} },
  ],
  "bac-d-2019-sn-math-ex3": [
    { apres: "3.b", figure: {"repere":{"xmin":-3,"xmax":2,"ymin":-8,"ymax":4},"courbes":[{"f":"(x-1)*(2+exp(2*x))","nom":"(C)","de":-2.95,"a":1.3,"xnom":-2.3}],"droites":[{"a":2,"b":-2,"nom":"D","pointille":true},{"a":2,"b":-3.359,"nom":"T","pointille":true}],"points":[{"x":0.5,"y":-2.359,"nom":"B"},{"x":0,"y":-3,"nom":"A"},{"x":1,"y":0,"nom":""}]} },
  ],
  "bac-d-2019-sn-math-ex4": [
    { apres: "4.c", figure: {"repere":{"xmin":-3.5,"xmax":5.5,"ymin":-3.5,"ymax":5.5},"courbes":[{"f":"(x-1)*(1-ln(x))","nom":"Γ","de":0.04,"a":5.5,"xnom":4.3},{"f":"(x-1)*(1-ln(x))","nom":"Γ'","de":1.763,"a":5.5,"reciproque":true,"xnom":-2}],"droites":[{"x":0,"pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":1.763,"y":0.33,"nom":""},{"x":1,"y":0,"nom":""},{"x":2.718,"y":0,"nom":""},{"x":0.33,"y":1.763,"nom":""},{"x":0,"y":2.718,"nom":""}]} },
  ],
  "bac-d-2022-sn-math-ex4": [
    { apres: "II.3.c", figure: {"repere":{"xmin":-2.5,"xmax":5,"ymin":-3,"ymax":2},"courbes":[{"f":"-(x+1)*exp(-x)-1","nom":"Γ","de":-1.6,"a":5,"xnom":2}],"droites":[{"a":0,"b":-1,"nom":"(Δ)","pointille":true}],"points":[{"x":0,"y":-2,"nom":""},{"x":1,"y":-1.736,"nom":"A"},{"x":-1,"y":-1,"nom":""},{"x":-1.278,"y":0,"nom":"α"}]} },
  ],
  "bac-d-2025-sc-math-ex3": [
    { apres: "3.c", figure: {"repere":{"xmin":-2,"xmax":4,"ymin":-3.5,"ymax":2},"courbes":[{"f":"1-x+x*exp(-x)","nom":"Γ","de":-1.45,"a":4,"xnom":-1.2}],"droites":[{"a":-1,"b":1,"nom":"D","pointille":true},{"a":-1,"b":1.368,"nom":"T","pointille":true}],"points":[{"x":0,"y":1,"nom":""},{"x":1,"y":0.368,"nom":""},{"x":-0.806,"y":0,"nom":"α"},{"x":1.35,"y":0,"nom":"β"}]} },
  ],
  "bac-d-2025-sn-math-ex3": [
    { apres: "4.b", figure: {"repere":{"xmin":-3,"xmax":4,"ymin":-3,"ymax":4},"courbes":[{"f":"1-(x+2)*exp(-x)","nom":"Γ","de":-2.2,"a":4,"xnom":3},{"f":"1-(x+2)*exp(-x)","nom":"Γ'","de":-1,"a":4,"reciproque":true,"xnom":0.4}],"droites":[{"a":0,"b":1,"nom":"D","pointille":true},{"x":1,"pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":-1,"y":-1.718,"nom":""},{"x":-1.718,"y":-1,"nom":""},{"x":-1.841,"y":0,"nom":""},{"x":1.146,"y":0,"nom":""},{"x":0,"y":-1,"nom":""}]} },
  ],
  "bac-d-2025-sn-math-ex4": [
    { apres: "4.b", figure: {"repere":{"xmin":-0.5,"xmax":6,"ymin":-0.5,"ymax":4},"courbes":[{"f":"x/2-ln(x)/(2*x)","nom":"(C)","de":0.2,"a":6,"xnom":0.35}],"droites":[{"x":0,"pointille":true},{"a":0.5,"b":0,"nom":"Δ","pointille":true},{"a":0.5,"b":-0.184,"nom":"T","pointille":true}],"points":[{"x":1,"y":0.5,"nom":""},{"x":2.718,"y":1.175,"nom":""}]} },
  ],
  "bac-d-2026-sn-math-ex3": [
    { apres: "4.d", figure: {"repere":{"xmin":-3,"xmax":3,"ymin":-3,"ymax":3},"courbes":[{"f":"exp(3*x)-3*exp(x)","nom":"Γ","de":-3,"a":0.73,"xnom":-2},{"f":"exp(3*x)-3*exp(x)","nom":"Γ'","de":0,"a":0.71,"reciproque":true,"xnom":1.5}],"droites":[{"a":0,"b":-2,"nom":"T","pointille":true},{"a":1,"b":0,"nom":"y=x","pointille":true}],"points":[{"x":0,"y":-2,"nom":""},{"x":0.549,"y":0,"nom":""},{"x":-2,"y":0,"nom":""},{"x":0,"y":0.549,"nom":""}]} },
  ],
};
