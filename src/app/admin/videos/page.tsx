/**
 * /admin/videos — publier soi-même les vidéos de cours par notion, faites par
 * l'outil vidéo (video-bacup-v2) : envoi du dossier « publication », place dans
 * un chapitre, consignes, brouillon ou publiée ; nouvelle voix d'une étape sans
 * renvoyer le reste.
 */
import Link from "next/link";

import { AdminOnly } from "../chapitres/AdminOnly";
import { VideosAdmin } from "./VideosAdmin";

export const metadata = {
  title: "Admin · Vidéos",
};

export const dynamic = "force-dynamic";

export default function AdminVideosPage() {
  return (
    <AdminOnly next="/admin/videos">
      <main className="mx-auto max-w-4xl px-3 pb-28 pt-6 sm:px-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">Vidéos par notion</h1>
          <Link href="/admin" className="text-sm font-semibold text-indigo-600 hover:underline">
            ← Admin
          </Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Ajoute le dossier « publication » que l&apos;outil vidéo a fait pour une notion, ou un dossier qui en contient
          plusieurs : la page se remplit toute seule (titre, chapitre, série, place, consignes). Une vidéo publiée apparaît dans
          l&apos;appli, dans la Bibliothèque, onglet « Cours », sous son chapitre, avec tes consignes. L&apos;élève la
          télécharge étape par étape et la regarde sans connexion. Pour changer la voix d&apos;une étape, relance voix.py puis
          « Nouvelle version » avec le même dossier : seuls les fichiers changés partent.
        </p>
        <VideosAdmin />
      </main>
    </AdminOnly>
  );
}
