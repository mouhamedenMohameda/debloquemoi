/**
 * Lecteur PDF de la Bibliothèque : le fichier vient directement de sa source
 * (rien n'est copié chez BacUp ; le téléphone garde les PDF déjà ouverts,
 * lib/pdfCache.ts, pour les relire sans réseau) et le nom de la source reste affiché en haut.
 *
 * iPhone : affichage natif du WebView. Android : pdf.js (voir lib/pdfViewer.ts).
 * Si le fichier ne s'affiche pas, l'élève peut l'ouvrir dans le navigateur.
 */
import { ArrowClockwise, ArrowSquareOut, CaretLeft, CaretRight, WarningCircle } from "phosphor-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

import { Surface, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { openResource } from "@/lib/openResource";
import { getPdf, pdfFileName } from "@/lib/pdfCache";
import { pdfFs, readPdfBase64 } from "@/lib/pdfFs";
import { isViewablePdfUrl, parsePdfViewerMessage, PDF_INLINE_MAX, pdfOrigin, pdfViewerHtml } from "@/lib/pdfViewer";
import { colors, shadowSoft } from "@/lib/theme";

/** Le PDF à montrer : la copie du téléphone, ou l'adresse en ligne (`uri` null). */
type Doc = { uri: string | null; dir?: string; base64?: string | null };
type State = { status: "loading"; percent: number | null } | { status: "ready" } | { status: "error" };

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default function PdfScreen() {
  const params = useLocalSearchParams<{ url: string; title: string; source: string; version?: string; bytes?: string }>();
  const url = one(params.url);
  const title = one(params.title);
  const source = one(params.source);
  const version = one(params.version) || undefined;
  const bytes = Number(one(params.bytes)) || undefined;
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const insets = useSafeAreaInsets();

  const [state, setState] = useState<State>({ status: "loading", percent: null });
  const [attempt, setAttempt] = useState(0);
  /** Après le premier affichage, un lien touché dans le PDF part dans le navigateur. */
  const shown = useRef(false);
  const valid = isViewablePdfUrl(url);
  const android = Platform.OS === "android";
  const [doc, setDoc] = useState<Doc | null>(null);

  // La copie du téléphone, téléchargée si besoin. Au moindre souci, lecture en ligne comme avant.
  useEffect(() => {
    if (!valid) return;
    let alive = true;
    setDoc(null);
    (async (): Promise<Doc> => {
      const fs = pdfFs();
      if (!fs || (android && (bytes ?? 0) > PDF_INLINE_MAX)) return { uri: null };
      // « Réessayer » : la copie est peut-être abîmée, on la retélécharge.
      if (attempt > 0) await fs.remove(fs.dir + pdfFileName({ url, version })).catch(() => undefined);
      const uri = await getPdf(fs, { url, version, bytes }, (done, total) => {
        if (alive) setState({ status: "loading", percent: total > 0 ? Math.round((100 * done) / total) : null });
      });
      if (!uri || !android) return { uri, dir: fs.dir };
      if (((await fs.size(uri)) ?? 0) > PDF_INLINE_MAX) return { uri: null };
      return { uri, base64: await readPdfBase64(uri) };
    })()
      .catch((): Doc => ({ uri: null }))
      .then((d) => alive && setDoc(d));
    return () => {
      alive = false;
    };
  }, [valid, android, url, version, bytes, attempt]);

  const html = useMemo(
    () => (valid && android && doc ? pdfViewerHtml(url, colors.background, doc.base64 ?? null) : ""),
    [valid, android, url, doc],
  );

  function retry() {
    shown.current = false;
    setState({ status: "loading", percent: null });
    setAttempt((n) => n + 1);
  }

  function onMessage(e: WebViewMessageEvent) {
    const m = parsePdfViewerMessage(e.nativeEvent.data);
    if (!m) return;
    if (m.type === "progress") setState({ status: "loading", percent: m.total > 0 ? Math.round((100 * m.loaded) / m.total) : null });
    else if (m.type === "loaded") setState({ status: "ready" });
    else setState({ status: "error" });
  }

  const Back = ar ? CaretRight : CaretLeft;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background, paddingTop: insets.top }}>
      {/* En-tête : retour, titre, source, ouvrir dans le navigateur */}
      <View className="flex-row items-center gap-2 px-3 pb-2 pt-1">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/library"))}
          accessibilityRole="button"
          accessibilityLabel={ar ? "رجوع" : "Retour"}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/90 active:scale-[0.95]"
          style={shadowSoft}
        >
          <Back size={20} weight="bold" color={colors.ink} />
        </Pressable>
        <View className="min-w-0 flex-1 px-1">
          <Text numberOfLines={1} className="text-[15px] font-bold text-ink">
            {title || "PDF"}
          </Text>
          {source ? (
            <Text numberOfLines={1} className="text-xs font-semibold text-brand">
              {ar ? `عبر ${source}` : `via ${source}`}
            </Text>
          ) : null}
        </View>
        {valid ? (
          <Pressable
            onPress={() => void openResource(url)}
            accessibilityRole="link"
            accessibilityLabel={ar ? "افتح في المتصفح" : "Ouvrir dans le navigateur"}
            className="h-11 w-11 items-center justify-center rounded-full bg-white/90 active:scale-[0.95]"
            style={shadowSoft}
          >
            <ArrowSquareOut size={19} weight="bold" color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-1">
        {valid && doc && state.status !== "error" ? (
          android ? (
            <WebView
              key={attempt}
              source={{ html, baseUrl: pdfOrigin(url) }}
              originWhitelist={["*"]}
              javaScriptEnabled
              allowFileAccess={false}
              setSupportMultipleWindows={false}
              onMessage={onMessage}
              onError={() => setState({ status: "error" })}
              style={{ flex: 1, backgroundColor: colors.background }}
            />
          ) : (
            <WebView
              key={attempt}
              source={{ uri: doc.uri ?? url }}
              originWhitelist={["https://*", "file://*"]}
              allowingReadAccessToURL={doc.dir}
              // Sans cette valeur, la nouvelle architecture de React Native passe 0 :
              // le défilement s'arrête dès qu'on lève le doigt (lent et saccadé).
              // « normal » = l'élan de Safari.
              decelerationRate="normal"
              onLoadEnd={() => {
                shown.current = true;
                setState((s) => (s.status === "error" ? s : { status: "ready" }));
              }}
              onLoadProgress={(e) => {
                // L'événement est recyclé par React Native : on lit la valeur tout de suite,
                // pas dans l'updater de setState qui s'exécute plus tard (nativeEvent vaut alors null).
                const progress = e.nativeEvent?.progress;
                if (typeof progress !== "number") return;
                setState((s) => (s.status === "loading" ? { status: "loading", percent: Math.round(100 * progress) } : s));
              }}
              onError={() => setState({ status: "error" })}
              onHttpError={() => setState({ status: "error" })}
              onShouldStartLoadWithRequest={(req) => {
                // Un lien dans le PDF part dans le navigateur, le lecteur garde le fichier.
                if (!shown.current || req.url === (doc.uri ?? url) || req.url === "about:blank") return true;
                if (/^https?:\/\//i.test(req.url)) void openResource(req.url);
                return false;
              }}
              style={{ flex: 1, backgroundColor: colors.background }}
            />
          )
        ) : null}

        {state.status === "loading" && valid ? (
          <View pointerEvents="none" className="absolute inset-x-0 top-6 items-center">
            <View className="flex-row items-center gap-2 rounded-full bg-white/95 px-4 py-2" style={shadowSoft}>
              <ActivityIndicator size="small" color={colors.brand} />
              <Text className="text-[13px] font-semibold text-ink">
                {ar ? "جارٍ التحميل" : "Chargement"}
                {state.percent !== null && state.percent > 0 ? ` · ${state.percent} %` : "…"}
              </Text>
            </View>
          </View>
        ) : null}

        {!valid || state.status === "error" ? (
          <View className="flex-1 justify-center px-5">
            <Surface className="items-center gap-3 p-5">
              <WarningCircle size={30} weight="duotone" color={colors.brand} />
              <Text className="text-center text-[15px] font-bold text-ink">
                {ar ? "تعذّر عرض هذا الملف هنا." : "Ce fichier ne s'affiche pas ici."}
              </Text>
              <Text className="text-center text-[13px] leading-5 text-muted">
                {ar
                  ? "قد يكون الاتصال ضعيفاً أو أن الموقع لا يسمح بعرضه داخل التطبيق. يمكنك فتحه في المتصفح."
                  : "La connexion est peut-être faible, ou le site ne permet pas de l'afficher dans l'appli. Tu peux l'ouvrir dans le navigateur."}
              </Text>
              {valid ? (
                <View className="mt-1 flex-row gap-2">
                  <Pressable onPress={retry} className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-[0.97]" style={{ backgroundColor: colors.field }}>
                    <ArrowClockwise size={15} weight="bold" color={colors.ink} />
                    <Text className="text-[13px] font-semibold text-ink">{ar ? "إعادة المحاولة" : "Réessayer"}</Text>
                  </Pressable>
                  <Pressable onPress={() => void openResource(url)} className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-[0.97]" style={{ backgroundColor: colors.ink }}>
                    <ArrowSquareOut size={15} weight="bold" color="#fff" />
                    <Text className="text-[13px] font-semibold" style={{ color: "#fff" }}>
                      {ar ? "افتح في المتصفح" : "Ouvrir dans le navigateur"}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </Surface>
          </View>
        ) : null}
      </View>
    </View>
  );
}
