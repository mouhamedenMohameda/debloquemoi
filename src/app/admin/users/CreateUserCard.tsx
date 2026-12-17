"use client";

import { useState, useTransition } from "react";

import { createUserAction } from "../actions";
import { CredentialsBox } from "./CredentialsBox";

/** Création d'un compte élève à partir de sa demande WhatsApp. */
export function CreateUserCard() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ login: string; tempPassword: string; credits?: number } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError(null);
    setCreated(null);
    startTransition(async () => {
      const r = await createUserAction(fd);
      if (r.ok) {
        setCreated({ login: r.login, tempPassword: r.tempPassword, credits: r.credits });
        form.reset();
      } else {
        setError(r.error);
      }
    });
  }

  return (
    <section className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 shadow-sm">
      <h2 className="text-sm font-bold text-indigo-900">➕ Créer un élève</h2>
      <form onSubmit={onSubmit} className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.7fr_1.4fr_auto]">
        <input
          name="whatsapp"
          required
          inputMode="tel"
          placeholder="WhatsApp (ex : 41234567)"
          className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select name="bac_filiere" defaultValue="" className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm">
          <option value="">Série ?</option>
          <option value="C">Série C</option>
          <option value="D">Série D</option>
        </select>
        <input
          name="credits"
          type="number"
          min="0"
          defaultValue={10}
          title="Crédits offerts"
          className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
        />
        <input
          name="email"
          type="email"
          placeholder="E-mail (facultatif)"
          className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50"
        >
          {pending ? "…" : "Créer"}
        </button>
      </form>
      <p className="mt-1.5 text-[11px] text-indigo-700/70">
        Avec ou sans +222 (00222, espaces, chiffres arabes acceptés). L&apos;élève se connecte avec ce numéro, avec ou sans +222.
      </p>
      {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      {created && (
        <>
          <p className="mt-3 text-xs font-semibold text-emerald-800">
            Compte créé{created.credits != null ? ` · ${created.credits} crédits offerts` : ""}.
          </p>
          <CredentialsBox login={created.login} tempPassword={created.tempPassword} isNew />
        </>
      )}
    </section>
  );
}
