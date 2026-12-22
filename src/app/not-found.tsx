import Link from "next/link";

import { getLocaleServer } from "@/lib/i18n";

export default async function NotFound() {
  const ar = (await getLocaleServer()) === "ar";
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-center">
      <h1 className="text-xl font-bold">{ar ? "الصفحة غير موجودة" : "Cette page n'existe pas"}</h1>
      <p className="mt-2 text-muted">
        {ar ? "ربما تغيّر الرابط أو كُتب بشكل خاطئ." : "Le lien a peut-être changé, ou il est mal écrit."}
      </p>
      <Link href="/" className="btn-brand mt-6 w-full">
        {ar ? "العودة إلى الرئيسية" : "Retour à l'accueil"}
      </Link>
    </main>
  );
}
