/**
 * /admin/bibliotheque — publier soi-même des cours, des sujets d'olympiades et
 * des annales en PDF, sans passer par le code : envoi du PDF, choix de sa
 * place, brouillon ou publié, puis modification ou retrait.
 *
 * Les fichiers sont rangés sur le serveur hors du dépôt (BIBLIOTHEQUE_DIR,
 * défaut /opt/debloquemoi-data/bibliotheque) et sauvegardés par scripts/backup.sh.
 */
import Link from "next/link";

import { AdminOnly } from "../chapitres/AdminOnly";
import { dossierBibliotheque } from "@/lib/bibliotheque/ajouts-store";
import { BibliothequeAdmin } from "./BibliothequeAdmin";

export const metadata = {
  title: "Admin · Bibliothèque",
};

export const dynamic = "force-dynamic";

export default function AdminBibliothequePage() {
  return (
    <AdminOnly next="/admin/bibliotheque">
      <main className="mx-auto max-w-4xl px-3 pb-28 pt-6 sm:px-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">Bibliothèque · cours, olympiades et annales</h1>
          <Link href="/admin" className="text-sm font-semibold text-indigo-600 hover:underline">
            ← Admin
          </Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Un PDF publié ici apparaît tout de suite chez les élèves, sur le site et dans l&apos;appli : les cours dans
          l&apos;onglet « Cours » de la Bibliothèque, les olympiades dans l&apos;onglet « Olympiades », les annales dans
          « Mes annales ». Un brouillon n&apos;est visible que d&apos;ici. Les fichiers sont gardés sur le serveur dans{" "}
          <code className="text-xs">{dossierBibliotheque()}</code>, hors du code : un déploiement n&apos;y touche pas.
        </p>
        <BibliothequeAdmin />
      </main>
    </AdminOnly>
  );
}
