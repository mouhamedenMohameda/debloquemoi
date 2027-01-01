/**
 * /telecharger — page publique : l'appli BacUp pour Android (APK, sans passer
 * par Google Play) et pour iPhone (App Store). En français et en arabe.
 */
import type { Metadata } from "next";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

import { apkDisponible, cheminApk32, lienGroupeWhatsapp, lienIos } from "@/lib/appli-telechargement";
import { whatsappContactUrl } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Télécharger BacUp · Android et iPhone",
  description: "Installe l'appli BacUp : le fichier pour Android, ou l'App Store pour iPhone.",
};

export const dynamic = "force-dynamic";

function mo(octets: number): string {
  return `${(octets / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 0 })} Mo`;
}

export default async function TelechargerPage() {
  const apk = await apkDisponible();
  const apk32 = await apkDisponible(cheminApk32());
  const ios = lienIos();
  const groupe = lienGroupeWhatsapp();
  const aide = whatsappContactUrl("Bonjour, j'ai besoin d'aide pour installer l'appli BacUp.");
  const carte = "rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm";
  const bouton = "mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-base font-bold text-white";

  return (
    <main className="app-bg min-h-[100dvh] px-5 pb-10 text-ink">
      {groupe ? (
        // Collé en haut : le bouton reste visible quand on fait défiler la page.
        <div className="sticky top-0 z-20 -mx-5 border-b border-[var(--line)] bg-white px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-sm">
          <a
            href={groupe}
            className="mx-auto flex min-h-12 w-full max-w-md items-center justify-center gap-3 rounded-full px-5 py-1.5 text-white"
            style={{ backgroundColor: "#128C4B" }}
            rel="noopener"
          >
            <WhatsappLogo size={26} weight="fill" aria-hidden className="shrink-0" />
            <span className="text-center leading-tight">
              <span className="block text-base font-bold">Rejoindre le groupe WhatsApp</span>
              <span lang="ar" dir="rtl" className="block text-sm font-semibold">
                انضم إلى مجموعة BacUp على واتساب
              </span>
            </span>
          </a>
        </div>
      ) : null}
      <div className="mx-auto max-w-md pt-10">
        <h1 className="text-center text-3xl font-extrabold">BacUp</h1>
        <p className="mt-2 text-center text-sm leading-6 text-muted">
          Installe l&apos;appli sur ton téléphone.
          <span lang="ar" dir="rtl" className="block">
            ثبّت التطبيق على هاتفك.
          </span>
        </p>

        <section className={`${carte} mt-8`}>
          <h2 className="text-lg font-bold">Android</h2>
          {apk ? (
            <>
              <a href="/telecharger/bacup.apk" download="bacup.apk" className={bouton} style={{ backgroundColor: "#16a34a" }}>
                Télécharger pour Android ({mo(apk.octets)})
              </a>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted">
                <li>Ouvre le fichier téléchargé (bacup.apk).</li>
                <li>Si Android le demande, autorise l&apos;installation depuis ton navigateur, puis appuie sur « Installer ».</li>
                <li>
                  Si BacUp est déjà installé depuis Google Play, désinstalle-le d&apos;abord : les deux ne peuvent pas se remplacer.
                </li>
              </ol>
              <ol lang="ar" dir="rtl" className="mt-3 list-decimal space-y-1 pr-5 text-sm leading-6 text-muted">
                <li>افتح الملف الذي نزّلته (bacup.apk).</li>
                <li>إذا طلب أندرويد ذلك، اسمح بالتثبيت من المتصفح ثم اضغط «تثبيت».</li>
                <li>إذا كان BacUp مثبتًا من Google Play، احذفه أولًا.</li>
              </ol>
              {apk32 ? (
                <p className="mt-4 text-sm leading-6 text-muted">
                  Téléphone ancien, et l&apos;appli ne s&apos;installe pas ?{" "}
                  <a href="/telecharger/bacup-32.apk" download="bacup-32.apk" className="font-semibold text-[#16a34a] underline">
                    Prends cette version ({mo(apk32.octets)})
                  </a>
                  <span lang="ar" dir="rtl" className="mt-1 block">
                    هاتف قديم ولم يُثبَّت التطبيق؟{" "}
                    <a href="/telecharger/bacup-32.apk" download="bacup-32.apk" className="font-semibold text-[#16a34a] underline">
                      نزّل هذه النسخة
                    </a>
                  </span>
                </p>
              ) : null}
            </>
          ) : (
            <p className="mt-2 text-sm leading-6 text-muted">Le fichier pour Android arrive très bientôt.</p>
          )}
        </section>

        <section className={`${carte} mt-4`}>
          <h2 className="text-lg font-bold">iPhone</h2>
          <a href={ios} className={bouton} style={{ backgroundColor: "#111827" }} rel="noopener">
            Ouvrir dans l&apos;App Store
          </a>
          <p lang="ar" dir="rtl" className="mt-3 text-sm leading-6 text-muted">
            افتح الرابط وثبّت BacUp من App Store.
          </p>
        </section>

        <p className="mt-8 text-center text-sm text-muted">
          Un souci pour installer ?{" "}
          <a href={aide} className="font-semibold text-[#128C4B] underline">
            Écris-nous sur WhatsApp
          </a>
        </p>
      </div>
    </main>
  );
}
