/**
 * /admin/savoir-faire — relecture des savoir-faire tirés des annales :
 * chaque chapitre, ses savoir-faire, les notions et les questions rangées
 * dedans. L'admin renomme, valide, fusionne et corrige.
 */
import { AdminOnly } from "../chapitres/AdminOnly";
import { SavoirFaireReview } from "./SavoirFaireReview";

export const metadata = {
  title: "Admin · Savoir-faire",
};

export default async function AdminSavoirFairePage() {
  return (
    <AdminOnly next="/admin/savoir-faire">
      <SavoirFaireReview />
    </AdminOnly>
  );
}
