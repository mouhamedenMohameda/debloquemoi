"use client";

/**
 * Fiche compte : abonnement vidéos (payé sur WhatsApp) et téléphone lié.
 *
 * Activer = un mois de plus (100 MRU), ajouté à la date de fin en cours.
 * La référence de la transaction est obligatoire : auth-api refuse une
 * référence déjà utilisée (même preuve envoyée deux fois).
 */
import { useEffect, useState, useTransition } from "react";

import type { DeviceState, VideoSubDetail } from "@/lib/auth-api";
import {
  abonnementAction,
  activerAbonnementAction,
  arreterAbonnementAction,
  deconnecterPartoutAction,
  nouvelAppareilAction,
  type AbonnementResult,
} from "../actions";

function fmtJour(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function fmtHeure(iso: string | null | undefined): string {
  if (!iso) return "jamais";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function AbonnementPanel({ userId, label }: { userId: number; label: string }) {
  const [sub, setSub] = useState<VideoSubDetail | null>(null);
  const [device, setDevice] = useState<DeviceState | null>(null);
  const [mois, setMois] = useState("1");
  const [montant, setMontant] = useState("");
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function appliquer(r: AbonnementResult) {
    if (r.ok) {
      setSub(r.sub);
      setDevice(r.device);
      if (r.message) setMessage({ ok: true, text: r.message });
    } else {
      setMessage({ ok: false, text: r.error });
    }
  }

  useEffect(() => {
    startTransition(async () => appliquer(await abonnementAction(userId)));
  }, [userId]);

  const prix = sub?.price_per_month_mru ?? 100;
  const nbMois = Math.max(1, Math.min(12, Number(mois) || 1));

  function activer() {
    const amount = montant.trim() === "" ? nbMois * prix : Number(montant);
    if (!window.confirm(`Activer ${nbMois} mois d'abonnement vidéos pour ${label} (${amount} MRU reçus) ?`)) return;
    startTransition(async () => {
      const r = await activerAbonnementAction(userId, { months: nbMois, amount_mru: amount, payment_ref: ref, admin_note: note });
      appliquer(r);
      if (r.ok) {
        setRef("");
        setNote("");
        setMontant("");
      }
    });
  }

  function arreter() {
    if (!window.confirm(`Arrêter tout de suite l'abonnement de ${label} ? (pour corriger une erreur)`)) return;
    startTransition(async () => appliquer(await arreterAbonnementAction(userId, note)));
  }

  function nouvelAppareil() {
    if (!window.confirm(`Autoriser un nouveau téléphone pour ${label} ? L'ancien sera déconnecté.`)) return;
    startTransition(async () => appliquer(await nouvelAppareilAction(userId)));
  }

  function deconnecter() {
    if (!window.confirm(`Déconnecter ${label} partout (téléphone et site) ?`)) return;
    startTransition(async () => appliquer(await deconnecterPartoutAction(userId)));
  }

  const actif = !!sub?.video_sub_active;

  return (
    <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-700">Abonnement vidéos</p>
        <p className={["text-xs font-semibold", actif ? "text-emerald-700" : "text-slate-500"].join(" ")}>
          {sub === null ? "…" : actif ? `Actif jusqu'au ${fmtJour(sub.video_sub_until)}` : sub.video_sub_until ? `Fini le ${fmtJour(sub.video_sub_until)}` : "Jamais abonné"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">Mois</span>
          <input type="number" min="1" max="12" value={mois} onChange={(e) => setMois(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-sm tabular-nums" />
        </label>
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">Reçu (MRU)</span>
          <input type="number" min="0" step="1" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder={String(nbMois * prix)} className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-sm tabular-nums" />
        </label>
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">Réf. transaction</span>
          <input type="text" maxLength={64} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="obligatoire" className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-sm" />
        </label>
        <label className="block">
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">Note</span>
          <input type="text" maxLength={256} value={note} onChange={(e) => setNote(e.target.value)} placeholder="optionnel" className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-sm" />
        </label>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {actif && (
          <button type="button" onClick={arreter} disabled={pending} className="rounded-full border border-red-300 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
            Arrêter
          </button>
        )}
        <button type="button" onClick={activer} disabled={pending || !ref.trim()} className="rounded-full bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow hover:bg-violet-700 disabled:opacity-50">
          {pending ? "…" : actif ? `Prolonger de ${nbMois} mois` : `Activer ${nbMois} mois`}
        </button>
      </div>
      <p className="text-[10px] text-slate-500">N&apos;active qu&apos;après avoir vu l&apos;argent arrivé sur ton compte. Pas de remboursement.</p>

      <div className="border-t border-violet-100 pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-700">Téléphone</p>
        {device === null ? (
          <p className="mt-1 text-xs text-slate-500">…</p>
        ) : (
          <div className="mt-1 space-y-1 text-xs text-slate-700">
            <p>
              {device.device_bound ? (
                <>
                  Téléphone lié <span className="font-mono">…{device.device_hint}</span> depuis le {fmtJour(device.device_bound_at)}
                </>
              ) : (
                "Aucun téléphone lié (il le sera à la prochaine connexion d'un abonné)."
              )}
            </p>
            <p className="text-slate-500">
              Dernière activité appli : {fmtHeure(device.app_last_seen_at)} · sessions ouvertes : {device.open_sessions.app} téléphone, {device.open_sessions.web} site
            </p>
            {device.device_changes > 2 && (
              <p className="font-semibold text-amber-700">⚠️ {device.device_changes} changements de téléphone : signe possible de partage.</p>
            )}
            {!device.session_unique && (
              <p className="text-amber-700">Verrou de session pas encore allumé sur le serveur : rien n&apos;est encore refusé ni déconnecté.</p>
            )}
          </div>
        )}
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={deconnecter} disabled={pending} className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
            Déconnecter partout
          </button>
          <button type="button" onClick={nouvelAppareil} disabled={pending || !device?.device_bound} className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
            Autoriser un nouveau téléphone
          </button>
        </div>
      </div>

      {message && (
        <p className={["rounded-lg px-3 py-2 text-xs", message.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"].join(" ")}>{message.text}</p>
      )}

      {sub && sub.events.length > 0 && (
        <details className="text-xs text-slate-600">
          <summary className="cursor-pointer select-none font-semibold">Historique ({sub.events.length})</summary>
          <ul className="mt-1 space-y-0.5">
            {sub.events.map((e) => (
              <li key={e.id}>
                {fmtJour(e.created_at)} · {e.kind === "activate" ? `+${Math.round(e.days / (sub.days_per_month || 30))} mois, ${e.amount_mru ?? 0} MRU, réf. ${e.payment_ref ?? "—"}` : "arrêt"}
                {e.note ? ` · ${e.note}` : ""} → fin {fmtJour(e.until_after)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
