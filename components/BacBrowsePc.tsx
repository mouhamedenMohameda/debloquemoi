/**
 * Annales en PDF d'une matière (physique-chimie, SVT), comme
 * src/app/bac/BacBrowsePdf.tsx du site : année → session → sujet et corrigé,
 * puis les recueils (GET /api/bac/annales-pc, /api/bac/annales-svt, gratuit,
 * sans IA). On ouvre le PDF de l'épreuve dans le lecteur de l'appli
 * (app/pdf.tsx), avec la mention « non officiel » ou « ressaisi » quand le nom
 * du fichier la porte.
 *
 * Maths : un bouton « Corrigé BacUp » ouvre, sous les PDF, toutes les
 * corrections rédigées de la session sur une seule page, sans aucun énoncé
 * (GET /api/bac/annales, exercices vérifiés seulement).
 *
 * Le panneau ne s'affiche pas tant qu'aucun PDF n'est rangé côté serveur.
 */
import { Atom, Books, CalendarBlank, CaretUp, FilePdf, Hourglass, Leaf, SealCheck, Student } from "phosphor-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { MathMarkdown } from "@/components/MathMarkdown";
import { Surface, Text } from "@/components/ui";
import { YearStrip } from "@/components/YearStrip";
import {
  annalePdfUrl,
  annalesPdfIndexPath,
  fileLabel,
  isEmptyIndex,
  noteLabel,
  noteOf,
  PC_SESSION_LABEL,
  pdfTitle,
  recueilLabel,
  sizeLabel,
  type AnnalesPcIndex,
  type PcFile,
  type PcSession,
  type PdfMatiere,
} from "@/lib/annalesPc";
import { loadAnnales } from "@/lib/annalesCache";
import { ApiError } from "@/lib/api";
import { correctionsMarkdown, localMathsIndex, pdfLinkUrl, sessionCorrections, type SessionRow } from "@/lib/annaleSujets";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import { openPdf } from "@/lib/openPdf";
import { colors } from "@/lib/theme";

const SOURCE = "BacUp";

const LABELS: Record<PdfMatiere, { fr: string; ar: string; epreuveFr: string; epreuveAr: string; videFr: string; videAr: string }> = {
  maths: {
    fr: "Annales de maths",
    ar: "حوليات الرياضيات",
    epreuveFr: "Épreuve de mathématiques",
    epreuveAr: "امتحان الرياضيات",
    videFr: "Pas encore d'annales de maths.",
    videAr: "لا توجد حوليات في الرياضيات بعد.",
  },
  pc: {
    fr: "Annales de physique-chimie",
    ar: "حوليات الفيزياء والكيمياء",
    epreuveFr: "Épreuve de physique-chimie",
    epreuveAr: "امتحان الفيزياء والكيمياء",
    videFr: "Pas encore d'annales de physique-chimie.",
    videAr: "لا توجد حوليات في الفيزياء والكيمياء بعد.",
  },
  svt: {
    fr: "Annales de sciences naturelles",
    ar: "حوليات العلوم الطبيعية",
    epreuveFr: "Épreuve de sciences naturelles",
    epreuveAr: "امتحان العلوم الطبيعية",
    videFr: "Pas encore d'annales de sciences naturelles.",
    videAr: "لا توجد حوليات في العلوم الطبيعية بعد.",
  },
};

function PdfPill({
  matiere,
  f,
  label,
  tone,
  title,
  ar,
}: {
  matiere: PdfMatiere;
  f: PcFile;
  label: string;
  tone: "sujet" | "corrige" | "recueil";
  title: string;
  ar: boolean;
}) {
  // Lien d'un autre site (maurimath.net) quand l'archive BacUp n'a pas ce sujet.
  const outside = f.url ? pdfLinkUrl(API_URL, f.url) : null;
  const url = outside ?? (f.url ? null : annalePdfUrl(API_URL, matiere, f.file));
  if (!url) return null;
  const green = tone === "corrige";
  const fg = green ? "#166534" : colors.ink;
  const note = outside ? null : noteLabel(f.note ?? noteOf(f.file), ar);
  const size = outside ? "maurimath.net" : [note, sizeLabel(f.bytes, ar)].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => openPdf({ url, title, source: outside ? "maurimath.net" : SOURCE, version: outside ? undefined : f.v, bytes: outside ? undefined : f.bytes })}
      accessibilityRole="button"
      accessibilityLabel={`${label}${size ? `, ${size}` : ""}`}
      className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
      style={{ backgroundColor: green ? "rgba(21,127,59,0.15)" : colors.field }}
    >
      {green ? <SealCheck size={15} weight="fill" color={fg} /> : <FilePdf size={15} weight="bold" color={fg} />}
      <Text className="text-[13px] font-semibold" style={{ color: fg }}>
        {label}
      </Text>
      {size ? (
        <Text className="text-[11px]" style={{ color: fg, opacity: 0.6 }}>
          {size}
        </Text>
      ) : null}
    </Pressable>
  );
}

function Missing({ text }: { text: string }) {
  return (
    <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
      <Hourglass size={14} weight="fill" color={colors.muted} />
      <Text className="text-[13px] font-semibold text-muted">{text}</Text>
    </View>
  );
}

/** `embedded` : sans carte ni en-tête, à l'intérieur de AnnalesBrowser. */
export function BacBrowsePc({
  filiere,
  matiere = "pc",
  embedded = false,
}: {
  filiere: string;
  matiere?: PdfMatiere;
  embedded?: boolean;
}) {
  const labels = LABELS[matiere];
  const Icon = matiere === "svt" ? Leaf : matiere === "maths" ? CalendarBlank : Atom;
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "fr";
  const [index, setIndex] = useState<AnnalesPcIndex | null>(null);
  const [annee, setAnnee] = useState<number | null>(null);
  const [session, setSession] = useState<PcSession>("normale");
  const [error, setError] = useState<string | null>(null);
  // Maths : corrections rédigées par année (clé « C-2019 »), et le panneau « Corrigé BacUp » ouvert.
  const [written, setWritten] = useState<Record<string, { session: PcSession; exercises: SessionRow[] }[]>>({});
  const [showWritten, setShowWritten] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setIndex(null);
    setAnnee(null);
    setError(null);
    // La copie du téléphone d'abord, puis la version du site si elle a changé.
    loadAnnales<AnnalesPcIndex>(annalesPdfIndexPath(matiere, filiere), (d) => {
      if (alive) setIndex({ years: d?.years ?? [], recueils: d?.recueils ?? [] });
    })
      .catch((e) => {
        if (!alive) return;
        // Maths : si le site ne répond pas (ou n'est pas encore à jour), les sujets maurimath.net de la Bibliothèque.
        if (matiere === "maths") {
          setIndex(localMathsIndex(filiere));
          return;
        }
        setError(e instanceof ApiError ? e.message : ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie.");
      });
    return () => {
      alive = false;
    };
    // la langue ne change que le message d'erreur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matiere, filiere, attempt]);

  if (isEmptyIndex(index)) {
    return embedded ? (
      <Text className="mt-4 text-sm text-muted">
        {ar ? labels.videAr : labels.videFr}
      </Text>
    ) : null;
  }

  const yearInfo = index?.years.find((y) => y.annee === annee);
  const sessionInfo = yearInfo?.sessions.find((s) => s.session === session) ?? yearInfo?.sessions[0];
  const title = (kind: "sujet" | "corrige", i: number, n: number) =>
    pdfTitle(filiere, { annee: yearInfo?.annee ?? 0, session: sessionInfo?.session ?? "normale", label: fileLabel(kind, i, n, ar) }, ar, matiere);

  // Comme les maths : la session normale d'abord quand l'année en a une.
  function pickYear(y: number) {
    if (y === annee) {
      setAnnee(null);
      return;
    }
    setAnnee(y);
    setShowWritten(false);
    const info = index?.years.find((x) => x.annee === y);
    setSession(info?.sessions.some((s) => s.session === "normale") ? "normale" : "complementaire");
    const key = `${filiere}-${y}`;
    if (matiere === "maths" && !written[key]) {
      loadAnnales<{ sessions?: { session: PcSession; exercises: SessionRow[] }[] }>(
        `/api/bac/annales?filiere=${encodeURIComponent(filiere)}&annee=${y}`,
        (d) => setWritten((w) => ({ ...w, [key]: d?.sessions ?? [] })),
      ).catch(() => undefined); // sans corrections rédigées, le bouton ne s'affiche pas
    }
  }

  // Maths : « Corrigé BacUp » = toutes les corrections rédigées de la session, sans énoncé.
  const corrections =
    matiere === "maths" && annee !== null && sessionInfo
      ? sessionCorrections(written[`${filiere}-${annee}`]?.find((s) => s.session === sessionInfo.session)?.exercises)
      : [];

  const Frame = embedded ? EmbeddedFrame : CardFrame;

  return (
    <Frame>
      {embedded ? null : (
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <Icon size={21} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[17px] font-bold text-ink">{ar ? labels.ar : labels.fr}</Text>
          <Text className="text-xs text-muted">
            {ar ? `شعبة ${filiere} · المواضيع والتصحيحات بصيغة PDF` : `Série ${filiere} · sujets et corrigés en PDF`}
          </Text>
        </View>
      </View>
      )}

      {!index && !error ? <ActivityIndicator className="mt-4" color={colors.brand} /> : null}

      {error ? (
        <Pressable onPress={() => setAttempt((n) => n + 1)} className="mt-3 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
          <Text className="text-sm font-medium" style={{ color: "#be123c" }}>
            {error} {ar ? "· إعادة المحاولة" : "· Réessayer"}
          </Text>
        </Pressable>
      ) : null}

      {index && index.years.length > 0 ? (
        <YearStrip years={index.years.map((y) => y.annee)} selected={annee} onPick={pickYear} />
      ) : null}

      {yearInfo ? (
        <View className="mt-4">
          {/* Sessions : mêmes pastilles que les annales de maths (BacBrowse). */}
          {yearInfo.sessions.length > 1 ? (
            <View className="mb-3 flex-row flex-wrap gap-2">
              {yearInfo.sessions.map((s) => {
                const on = session === s.session;
                return (
                  <Pressable
                    key={s.session}
                    onPress={() => {
                      setSession(s.session);
                      setShowWritten(false);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    className="rounded-full px-3.5 py-2 active:scale-[0.96]"
                    style={{ backgroundColor: on ? colors.brand : "rgba(194,65,12,0.1)" }}
                  >
                    <Text className="text-[13px] font-semibold" style={{ color: on ? "#fff" : colors.brand }}>
                      {PC_SESSION_LABEL[lang][s.session]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text className="mb-3 px-1 text-sm font-semibold text-ink">{PC_SESSION_LABEL[lang][yearInfo.sessions[0].session]}</Text>
          )}

          {sessionInfo ? (
            <View className="rounded-2xl p-4" style={{ backgroundColor: "rgba(255,255,255,0.7)" }}>
              <View className="flex-row items-start gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                  <FilePdf size={21} weight="duotone" color={colors.brand} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[15px] font-bold text-ink">{ar ? labels.epreuveAr : labels.epreuveFr}</Text>
                  <Text numberOfLines={1} className="text-xs text-muted">
                    {ar ? "الموضوع والتصحيح بصيغة PDF" : "Sujet et corrigé en PDF"}
                  </Text>
                </View>
              </View>
              <View className="mt-3 flex-row flex-wrap gap-2">
                {sessionInfo.sujets.map((f, i) => (
                  <PdfPill
                    key={f.file}
                    matiere={matiere}
                    f={f}
                    tone="sujet"
                    ar={ar}
                    label={fileLabel("sujet", i, sessionInfo.sujets.length, ar)}
                    title={title("sujet", i, sessionInfo.sujets.length)}
                  />
                ))}
                {sessionInfo.sujets.length === 0 ? <Missing text={ar ? "الموضوع قادم قريباً" : "Sujet bientôt"} /> : null}
                {sessionInfo.corriges.map((f, i) => (
                  <PdfPill
                    key={f.file}
                    matiere={matiere}
                    f={f}
                    tone="corrige"
                    ar={ar}
                    label={fileLabel("corrige", i, sessionInfo.corriges.length, ar)}
                    title={title("corrige", i, sessionInfo.corriges.length)}
                  />
                ))}
                {corrections.length > 0 ? (
                  <Pressable
                    onPress={() => setShowWritten((v) => !v)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showWritten }}
                    className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
                    style={{ backgroundColor: showWritten ? "#15803d" : "rgba(21,127,59,0.15)" }}
                  >
                    <Student size={15} weight="fill" color={showWritten ? "#fff" : "#166534"} />
                    <Text className="text-[13px] font-semibold" style={{ color: showWritten ? "#fff" : "#166534" }}>
                      {ar ? "تصحيح BacUp" : "Corrigé BacUp"}
                    </Text>
                  </Pressable>
                ) : null}
                {sessionInfo.corriges.length === 0 && corrections.length === 0 ? (
                  <Missing text={ar ? "التصحيح قادم قريباً" : "Corrigé bientôt"} />
                ) : null}
              </View>
              {showWritten && corrections.length > 0 ? (
                <View className="mt-3 rounded-2xl bg-background p-1">
                  <MathMarkdown markdown={correctionsMarkdown(corrections, ar)} />
                </View>
              ) : null}
            </View>
          ) : null}

          <Pressable onPress={() => setAnnee(null)} className="mt-3 flex-row items-center gap-1 self-start px-1 py-1">
            <CaretUp size={13} weight="bold" color={colors.muted} />
            <Text className="text-xs font-semibold text-muted">{ar ? "إغلاق السنة" : "Fermer l'année"}</Text>
          </Pressable>
        </View>
      ) : null}

      {index && index.recueils.length > 0 ? (
        <View className="mt-4 pt-3" style={{ borderTopWidth: 1, borderTopColor: "rgba(27,27,31,0.05)" }}>
          <View className="mb-2 flex-row items-center gap-1.5 px-1">
            <Books size={14} weight="bold" color={colors.muted} />
            <Text className="text-xs font-semibold text-muted">{ar ? "مجموعات" : "Recueils"}</Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {index.recueils.map((r) => {
              const label = recueilLabel(r, ar);
              return (
                <PdfPill key={r.file} matiere={matiere} f={r} tone="recueil" ar={ar} label={label} title={pdfTitle(filiere, { recueil: label }, ar, matiere)} />
              );
            })}
          </View>
        </View>
      ) : null}
    </Frame>
  );
}

function CardFrame({ children }: { children: ReactNode }) {
  return <Surface className="mt-4 p-4">{children}</Surface>;
}

function EmbeddedFrame({ children }: { children: ReactNode }) {
  return <View>{children}</View>;
}
