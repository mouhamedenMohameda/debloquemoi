/**
 * Annales de physique-chimie en PDF, comme src/app/bac/BacBrowsePc.tsx du site :
 * année → session → sujet et corrigé, puis les recueils (GET /api/bac/annales-pc,
 * gratuit, sans IA). Les exercices ne sont pas encore extraits : on ouvre le PDF
 * de l'épreuve dans le lecteur de l'appli (app/pdf.tsx).
 *
 * Le panneau ne s'affiche pas tant qu'aucun PDF n'est rangé côté serveur.
 */
import { Atom, Books, CaretUp, FilePdf, Hourglass, SealCheck } from "phosphor-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { Surface, Text } from "@/components/ui";
import { YearStrip } from "@/components/YearStrip";
import {
  annalePcPdfUrl,
  annalesPcIndexPath,
  fileLabel,
  isEmptyIndex,
  PC_SESSION_LABEL,
  pdfTitle,
  recueilLabel,
  sizeLabel,
  type AnnalesPcIndex,
  type PcFile,
  type PcSession,
} from "@/lib/annalesPc";
import { api, ApiError } from "@/lib/api";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import { openPdf } from "@/lib/openPdf";
import { colors } from "@/lib/theme";

const SOURCE = "BacUp";

function PdfPill({
  f,
  label,
  tone,
  title,
  ar,
}: {
  f: PcFile;
  label: string;
  tone: "sujet" | "corrige" | "recueil";
  title: string;
  ar: boolean;
}) {
  const url = annalePcPdfUrl(API_URL, f.file);
  if (!url) return null;
  const green = tone === "corrige";
  const fg = green ? "#166534" : colors.ink;
  const size = sizeLabel(f.bytes, ar);
  return (
    <Pressable
      onPress={() => openPdf({ url, title, source: SOURCE })}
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
export function BacBrowsePc({ filiere, embedded = false }: { filiere: string; embedded?: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "fr";
  const [index, setIndex] = useState<AnnalesPcIndex | null>(null);
  const [annee, setAnnee] = useState<number | null>(null);
  const [session, setSession] = useState<PcSession>("normale");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setIndex(null);
    setAnnee(null);
    setError(null);
    api
      .get<AnnalesPcIndex>(annalesPcIndexPath(filiere))
      .then((d) => {
        if (alive) setIndex({ years: d?.years ?? [], recueils: d?.recueils ?? [] });
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie.");
      });
    return () => {
      alive = false;
    };
    // la langue ne change que le message d'erreur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filiere, attempt]);

  if (isEmptyIndex(index)) {
    return embedded ? (
      <Text className="mt-4 text-sm text-muted">
        {ar ? "لا توجد حوليات في الفيزياء والكيمياء بعد." : "Pas encore d'annales de physique-chimie."}
      </Text>
    ) : null;
  }

  const yearInfo = index?.years.find((y) => y.annee === annee);
  const sessionInfo = yearInfo?.sessions.find((s) => s.session === session) ?? yearInfo?.sessions[0];
  const title = (kind: "sujet" | "corrige", i: number, n: number) =>
    pdfTitle(filiere, { annee: yearInfo?.annee ?? 0, session: sessionInfo?.session ?? "normale", label: fileLabel(kind, i, n, ar) }, ar);

  // Comme les maths : la session normale d'abord quand l'année en a une.
  function pickYear(y: number) {
    if (y === annee) {
      setAnnee(null);
      return;
    }
    setAnnee(y);
    const info = index?.years.find((x) => x.annee === y);
    setSession(info?.sessions.some((s) => s.session === "normale") ? "normale" : "complementaire");
  }

  const Frame = embedded ? EmbeddedFrame : CardFrame;

  return (
    <Frame>
      {embedded ? null : (
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <Atom size={21} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[17px] font-bold text-ink">{ar ? "حوليات الفيزياء والكيمياء" : "Annales de physique-chimie"}</Text>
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
                    onPress={() => setSession(s.session)}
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
                  <Text className="text-[15px] font-bold text-ink">{ar ? "امتحان الفيزياء والكيمياء" : "Épreuve de physique-chimie"}</Text>
                  <Text numberOfLines={1} className="text-xs text-muted">
                    {ar ? "الموضوع والتصحيح بصيغة PDF" : "Sujet et corrigé en PDF"}
                  </Text>
                </View>
              </View>
              <View className="mt-3 flex-row flex-wrap gap-2">
                {sessionInfo.sujets.map((f, i) => (
                  <PdfPill
                    key={f.file}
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
                    f={f}
                    tone="corrige"
                    ar={ar}
                    label={fileLabel("corrige", i, sessionInfo.corriges.length, ar)}
                    title={title("corrige", i, sessionInfo.corriges.length)}
                  />
                ))}
                {sessionInfo.corriges.length === 0 ? <Missing text={ar ? "التصحيح قادم قريباً" : "Corrigé bientôt"} /> : null}
              </View>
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
                <PdfPill key={r.file} f={r} tone="recueil" ar={ar} label={label} title={pdfTitle(filiere, { recueil: label }, ar)} />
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
