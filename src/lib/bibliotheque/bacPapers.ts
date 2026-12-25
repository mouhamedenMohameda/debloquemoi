// Copie de lib/bacPapers.ts de l'appli (branche mobile) : reporter toute modification des deux côtés.
/**
 * Sujets du bac mauritanien de mathématiques, séries C et D, en PDF direct.
 *
 * Source : la page « Sujets bac » de maurimath.net (relevée le 15 décembre
 * 2026). Chaque fichier est un LIEN vers le PDF de maurimath.net, ouvert dans
 * le lecteur de l'appli ; rien n'est recopié chez BacUp. Échantillon vérifié
 * le 15 décembre 2026 (2012 D, 2015 C, 2016 D, 2022 C, 2025 C) : les fichiers
 * s'ouvrent sans mot de passe et leur texte se lit.
 *
 * Remarques sur les noms de série relevés dans les fichiers : la série C est
 * aussi appelée « C & TMGM » puis « M & TMGM » (2025) ; la série D est
 * « Sciences de la nature ». En 2022, le sujet est celui du nouveau programme
 * (« série C expérimentale »).
 */
import type { Bilingual } from "./libraryCatalog";
import type { OlympiadPaper } from "./olympiadPapers";

const SRC = "maurimath.net";
const sbac = (file: string) => `https://maurimath.net/documents/sbac/${file}`;

type Session = "normale" | "complementaire";

const SESSION: Record<Session, Bilingual> = {
  normale: { fr: "session normale", ar: "الدورة العادية" },
  complementaire: { fr: "session complémentaire", ar: "الدورة التكميلية" },
};

function bac(year: number, series: "C" | "D", session: Session, file: string, newProgramme = false): OlympiadPaper {
  const extra: Bilingual = newProgramme ? { fr: " (nouveau programme)", ar: " (البرنامج الجديد)" } : { fr: "", ar: "" };
  return {
    id: `bac-${series.toLowerCase()}-${year}-${session === "normale" ? "sn" : "sc"}`,
    competition: "bac",
    year,
    series,
    title: {
      fr: `Bac ${series}, ${SESSION[session].fr}${extra.fr}`,
      ar: `باك ${series}، ${SESSION[session].ar}${extra.ar}`,
    },
    source: SRC,
    files: [{ kind: "sujet", lang: "FR", url: sbac(file) }],
  };
}

export const BAC_PAPERS: OlympiadPaper[] = [
  bac(2025, "C", "normale", "BacC2025SN.pdf"),
  bac(2025, "D", "normale", "BacD2025SN.pdf"),
  bac(2024, "C", "normale", "SujetBacC2024SN.pdf"),
  bac(2024, "D", "normale", "SujetBacD2024SN.pdf"),
  bac(2022, "C", "normale", "BacCExpSN2022.pdf", true),
  bac(2022, "C", "complementaire", "BacCExpSC2022.pdf", true),
  bac(2022, "D", "normale", "BacDExpSN2022.pdf", true),
  bac(2022, "D", "complementaire", "BacDExpSC2022.pdf", true),
  bac(2021, "C", "normale", "BacC2021SN.pdf"),
  bac(2021, "D", "normale", "BacD2021SN.pdf"),
  bac(2020, "C", "normale", "BacC2020sn.pdf"),
  bac(2020, "D", "normale", "BacD2020sn.pdf"),
  bac(2019, "C", "normale", "BacC2019SN.pdf"),
  bac(2019, "D", "normale", "BacD2019SN.pdf"),
  bac(2018, "C", "normale", "MathsBacC18.pdf"),
  bac(2018, "D", "normale", "MathsBacD18.pdf"),
  bac(2017, "C", "normale", "MathsBacC2017sn.pdf"),
  bac(2016, "C", "normale", "BacC2016sn.pdf"),
  bac(2016, "C", "complementaire", "BacC2016comp.pdf"),
  bac(2016, "D", "normale", "BacD2016sn.pdf"),
  bac(2016, "D", "complementaire", "BacD2016comp.pdf"),
  bac(2015, "C", "normale", "p2a-2015n.pdf"),
  bac(2015, "C", "complementaire", "p3a-2015c.pdf"),
  bac(2015, "D", "normale", "BacD2015sn.pdf"),
  bac(2015, "D", "complementaire", "BacD2015sc.pdf"),
  bac(2014, "C", "normale", "p4a-2014n.pdf"),
  bac(2014, "C", "complementaire", "p5a-2014c.pdf"),
  bac(2013, "C", "normale", "p6a-2013n.pdf"),
  bac(2013, "C", "complementaire", "p7a-2013c.pdf"),
  bac(2012, "C", "normale", "p8a-2012n.pdf"),
  bac(2012, "C", "complementaire", "p9a-2012c.pdf"),
  bac(2012, "D", "normale", "ahid12%20%281%29.pdf"),
];

/** Les sujets du bac, du plus récent au plus ancien ; seulement ceux de la série de l'élève quand on la connaît. */
export function bacPapersFor(filiere: "C" | "D" | null | undefined, items: OlympiadPaper[] = BAC_PAPERS): OlympiadPaper[] {
  return items
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !filiere || !p.series || p.series === filiere)
    .sort((a, b) => b.p.year - a.p.year || a.i - b.i)
    .map(({ p }) => p);
}
