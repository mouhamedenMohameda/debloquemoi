/**
 * /confidentialite — politique de confidentialité de BacUp (site + app),
 * en français et en arabe. Page publique : son adresse est demandée par
 * l'App Store et le Play Store.
 */
import type { Metadata } from "next";

import { whatsappContactUrl } from "@/lib/contact";

export const metadata: Metadata = {
  title: "BacUp · Confidentialité",
  description: "Quelles données BacUp collecte, pourquoi, et comment supprimer ton compte.",
};

const UPDATED = "23 décembre 2026";
const UPDATED_AR = "23 ديسمبر 2026";

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-6 scroll-mt-6">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-6 text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const contactFr = whatsappContactUrl("Bonjour, j'ai une question sur mes données BacUp.");
  const contactAr = whatsappContactUrl("السلام عليكم، لدي سؤال حول بياناتي في BacUp.");

  return (
    <main className="app-bg min-h-[100dvh] px-5 py-10 text-ink">
      <article lang="fr" dir="ltr" className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-extrabold">Politique de confidentialité</h1>
        <p className="mt-1 text-xs text-muted">Dernière mise à jour : {UPDATED}</p>
        <p className="mt-4 text-sm leading-6 text-muted">
          Cette page explique quelles données BacUp (le site et l&apos;application mobile) collecte, pourquoi, et comment
          les supprimer.
        </p>

        <Section title="Données collectées">
          <p>
            Ton numéro WhatsApp (il sert d&apos;identifiant), ton adresse e-mail si elle est renseignée, ton numéro NNI s&apos;il
            est renseigné, ta série (C ou D), ton solde de crédits, tes demandes de recharge avec la capture de paiement,
            ton code de parrainage et les exercices (photos ou texte) que tu envoies pour obtenir un indice ou une
            correction.
          </p>
        </Section>

        <Section title="Utilisation">
          <p>
            Uniquement pour faire fonctionner le service : ton compte, tes crédits, les indices et corrections, et le
            parrainage. Pas de publicité, pas de revente de données, pas de suivi entre applications ou sites.
          </p>
        </Section>

        <Section title="Traitement des exercices par l'intelligence artificielle">
          <p>
            Les exercices que tu envoies sont transmis au service Groq (États-Unis), qui fait tourner les modèles
            d&apos;intelligence artificielle produisant la lecture des photos, les indices et les corrections. Ils ne sont
            envoyés que pour répondre à ta demande.
          </p>
        </Section>

        <Section title="Conservation">
          <p>
            Tes données de compte sont gardées tant que ton compte existe. L&apos;historique de tes exercices (tes 50
            derniers exercices et leurs corrections) est enregistré sur ton compte, pour que tu le retrouves dans
            l&apos;application et sur le site. Tu peux effacer un exercice de l&apos;historique à tout moment : il disparaît
            sur tous tes appareils.
          </p>
        </Section>

        <Section id="supprimer-compte" title="Supprimer ton compte">
          <p>
            Dans l&apos;application : onglet Compte, puis « Supprimer mon compte ». Ton compte, tes crédits, tes demandes de
            recharge et leurs captures, l&apos;historique de tes exercices et tes données de parrainage sont effacés
            définitivement. Tu peux aussi le demander sur WhatsApp.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Pour toute question sur tes données :{" "}
            <a href={contactFr} className="font-semibold text-brand underline">
              écris-nous sur WhatsApp
            </a>
            .
          </p>
        </Section>
      </article>

      <hr className="mx-auto my-10 max-w-2xl border-[var(--line)]" />

      <article lang="ar" dir="rtl" className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-extrabold">سياسة الخصوصية</h1>
        <p className="mt-1 text-xs text-muted">آخر تحديث : {UPDATED_AR}</p>
        <p className="mt-4 text-sm leading-6 text-muted">
          توضح هذه الصفحة البيانات التي يجمعها BacUp (الموقع والتطبيق) ولماذا، وكيف تحذفها.
        </p>

        <Section title="البيانات التي نجمعها">
          <p>
            رقم واتساب (يُستعمل للدخول)، وبريدك الإلكتروني إن وُجد، ورقمك الوطني (NNI) إن وُجد، وشعبتك (C أو D)، ورصيدك،
            وطلبات الشحن مع لقطة الدفع، ورمز الإحالة، والتمارين (صورا أو نصوصا) التي ترسلها للحصول على تلميح أو تصحيح.
          </p>
        </Section>

        <Section title="الاستعمال">
          <p>
            فقط لتشغيل الخدمة : حسابك ورصيدك والتلميحات والتصحيحات والإحالة. لا إعلانات، ولا بيع للبيانات، ولا تتبع بين
            التطبيقات أو المواقع.
          </p>
        </Section>

        <Section title="معالجة التمارين بالذكاء الاصطناعي">
          <p>
            تُرسل التمارين إلى خدمة Groq (الولايات المتحدة) التي تشغّل نماذج الذكاء الاصطناعي لقراءة الصور وإنتاج
            التلميحات والتصحيحات، ولا تُرسل إلا للرد على طلبك.
          </p>
        </Section>

        <Section title="مدة الحفظ">
          <p>
            نحتفظ ببيانات حسابك ما دام الحساب موجودا. يُحفظ أرشيف تمارينك (آخر 50 تمرينا مع تصحيحاتها) في حسابك، لتجده في
            التطبيق وفي الموقع. يمكنك حذف أي تمرين من الأرشيف في أي وقت، فيختفي من كل أجهزتك.
          </p>
        </Section>

        <Section title="حذف حسابك">
          <p>
            في التطبيق : تبويب الحساب، ثم « حذف حسابي ». يُحذف حسابك ورصيدك وطلبات الشحن ولقطاتها وأرشيف تمارينك وبيانات الإحالة نهائيا.
            يمكنك أيضا طلب ذلك عبر واتساب.
          </p>
        </Section>

        <Section title="التواصل">
          <p>
            لأي سؤال حول بياناتك :{" "}
            <a href={contactAr} className="font-semibold text-brand underline">
              راسلنا على واتساب
            </a>
            .
          </p>
        </Section>
      </article>
    </main>
  );
}
