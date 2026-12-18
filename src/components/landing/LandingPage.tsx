/**
 * Présentation de BacUp, servie à l'adresse « / » aux visiteurs sans compte
 * (l'ancienne adresse /landing redirige en 301 vers « / »).
 */
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle,
  Lightbulb,
  MathOperations,
  ShieldCheck,
  Sparkle,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";

import { RevealOnScroll } from "./RevealOnScroll";
import { CHAPITRES } from "@/lib/seo";
import { BrandMark, BrandName } from "@/components/BrandMark";


export function LandingPage() {
  return (
    <div className="app-bg min-h-[100dvh] text-ink antialiased">
      <Nav />
      <main>
        <Hero />
        <Steps />
        <Chapters />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

/* ───────────────────────── Nav ───────────────────────── */

function Logo({ small = false, hideNameOnTiny = false }: { small?: boolean; hideNameOnTiny?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden
        className={`bg-brand grid place-items-center shadow-[0_6px_16px_-6px_rgba(194,65,12,0.8)] ${
          small ? "h-7 w-7 rounded-lg" : "h-9 w-9 rounded-[0.9rem]"
        }`}
      >
        <BrandMark size={small ? 15 : 20} />
      </span>
      <BrandName
        className={`font-display font-extrabold ${small ? "text-sm" : "text-[17px]"} ${hideNameOnTiny ? "hidden min-[400px]:inline" : ""}`}
      />
    </span>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 bg-[var(--background)]/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-5">
        <Link href="/" className="press shrink-0" aria-label="BacUp">
          <Logo hideNameOnTiny />
        </Link>
        <div className="flex items-center gap-2">
          {/* Sur téléphone aussi : un élève qui a déjà un compte doit pouvoir se connecter d'ici. */}
          <Link href="/login" className="press whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-semibold sm:px-4 sm:text-sm text-muted hover:text-ink">
            Se connecter
          </Link>
          <Link href="/register" className="btn-brand whitespace-nowrap !rounded-full !px-3 !py-2 !text-[13px] sm:!px-4 sm:!text-sm">
            Demander un compte
            <ArrowRight size={15} weight="bold" className="hidden min-[400px]:inline" />
          </Link>
        </div>
      </nav>
    </header>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 pt-12 pb-20 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="text-center lg:text-start">
          <span className="fade-up pill bg-white/80 text-brand shadow-[var(--shadow-soft)]">
            <Sparkle size={14} weight="fill" />
            Maths · Bac C et D
          </span>

          <h1
            className="font-display fade-up mt-5 text-[2.6rem] font-extrabold leading-[1.02] md:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Débloque tes maths du bac,
            <br />
            <span className="text-gradient">une question à la fois.</span>
          </h1>

          <p
            className="fade-up mx-auto mt-5 max-w-[34ch] text-[17px] text-muted lg:mx-0"
            style={{ animationDelay: "160ms" }}
          >
            Une photo de ton exercice. Un indice pour trouver toi-même, puis la correction si tu veux.
          </p>

          <div
            className="fade-up mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
            style={{ animationDelay: "240ms" }}
          >
            <Link href="/bac" className="btn-brand group w-full !rounded-full !px-7 !py-4 sm:w-auto">
              Voir les annales gratuitement
              <ArrowRight size={18} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/register" className="press flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold text-ink hover:bg-white/70">
              <ShieldCheck size={18} weight="fill" className="text-brand-2" />
              Demander un compte · 10 crédits offerts
            </Link>
          </div>
        </div>

        <PhoneMock />
      </div>
    </section>
  );
}

/** Illustration de la boucle « photo → indices → trouvé », sans photo stock. */
function PhoneMock() {
  return (
    <div className="fade-up relative mx-auto w-full max-w-[340px]" style={{ animationDelay: "200ms" }}>
      <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-brand/15 blur-3xl" />
      <div className="float-y rounded-[2.6rem] border border-white/70 bg-white/70 p-3 shadow-[0_40px_80px_-30px_rgba(27, 27, 31,0.45)] backdrop-blur-xl">
        <div className="space-y-3 rounded-[2rem] bg-[var(--background)] p-4">
          {/* Exercice photographié */}
          <div className="surface flex items-center gap-3 !rounded-2xl p-3">
            <span className="icon-tile h-11 w-11 bg-brand/10 text-brand">
              <Camera size={22} weight="duotone" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[15px] font-semibold text-ink">∫₀¹ x·eˣ dx = ?</div>
              <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-ink/10" />
            </div>
          </div>

          {/* Indices */}
          {[
            { n: 1, w: "w-4/5", tint: "bg-sun/20 text-amber-600" },
            { n: 2, w: "w-3/5", tint: "bg-brand/10 text-brand" },
          ].map((h) => (
            <div key={h.n} className="surface flex items-center gap-3 !rounded-2xl p-3">
              <span className={`icon-tile h-9 w-9 ${h.tint}`}>
                <Lightbulb size={19} weight="fill" />
              </span>
              <div className="flex-1 space-y-1.5">
                <div className={`h-1.5 ${h.w} rounded-full bg-ink/15`} />
                <div className="h-1.5 w-2/5 rounded-full bg-ink/10" />
              </div>
            </div>
          ))}

          {/* Trouvé */}
          <div className="bg-brand-grad flex items-center gap-3 rounded-2xl p-3 text-white shadow-[0_14px_30px_-12px_rgba(194, 65, 12,0.8)]">
            <CheckCircle size={26} weight="fill" />
            <span className="font-display text-[15px] font-bold">= 1 · Trouvé !</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Étapes ───────────────────────── */

const STEPS = [
  { Icon: Camera, title: "Photographie", sub: "ton exercice", tint: "bg-brand/10 text-brand" },
  { Icon: Lightbulb, title: "Reçois un indice", sub: "avant la solution", tint: "bg-sun/20 text-amber-600" },
  { Icon: Trophy, title: "Trouve", sub: "puis vérifie avec la correction", tint: "bg-brand-2/15 text-green-700" },
];

function Steps() {
  return (
    <section id="features" className="px-5 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <RevealOnScroll>
          <h2 className="font-display text-center text-3xl font-extrabold md:text-4xl">
            Comment ça marche
          </h2>
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STEPS.map(({ Icon, title, sub, tint }, i) => (
            <RevealOnScroll key={title}>
              <div className="surface surface-hover relative flex h-full flex-col items-center p-7 text-center">
                <span className="absolute top-4 end-5 font-display text-sm font-bold text-ink/20">
                  0{i + 1}
                </span>
                <span className={`icon-tile h-16 w-16 !rounded-[1.3rem] ${tint}`}>
                  <Icon size={32} weight="duotone" />
                </span>
                <p className="font-display mt-5 text-lg font-bold">{title}</p>
                <p className="text-sm text-muted">{sub}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Chapitres ───────────────────────── */

/** BacUp ne couvre que les maths du bac C et D : on montre les chapitres, pas d'autres matières. */

function Chapters() {
  return (
    <section aria-labelledby="chapitres-titre" className="px-5 pb-16 md:pb-24">
      <RevealOnScroll>
        <div className="mx-auto max-w-3xl text-center">
          <span className="icon-tile mx-auto h-14 w-14 !rounded-[1.1rem] bg-brand/10 text-brand">
            <MathOperations size={28} weight="duotone" />
          </span>
          <h2 id="chapitres-titre" className="font-display mt-4 text-2xl font-extrabold md:text-3xl">
            Les maths du bac C et D
          </h2>
          <p className="mt-2 text-muted">Les chapitres qui tombent au bac, avec les annales corrigées.</p>
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {CHAPITRES.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/chapitres/${c.slug}`}
                  className="surface surface-hover press block !rounded-full px-4 py-2 text-sm font-semibold"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </RevealOnScroll>
    </section>
  );
}

/* ───────────────────────── CTA ───────────────────────── */

function CTA() {
  return (
    <section id="cta" className="px-5 pb-20 md:pb-28">
      <RevealOnScroll>
        <div className="bg-brand-grad relative mx-auto max-w-5xl overflow-hidden rounded-[2.2rem] px-8 py-14 text-center shadow-[0_40px_80px_-30px_rgba(194, 65, 12,0.7)] md:py-20">
          <div aria-hidden className="absolute -top-20 -end-20 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          <div aria-hidden className="absolute -bottom-24 -start-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <Sparkle size={40} weight="fill" className="float-y relative mx-auto text-white/90" />
          <h2 className="font-display relative mt-4 text-3xl font-extrabold text-white md:text-5xl">
            Prêt ?
          </h2>
          <p className="relative mx-auto mt-2 max-w-[44ch] text-white/80">
            Annales et corrigés gratuits. Avec ton compte, 10 crédits offerts : 1 crédit pour une photo ou une question,
            3 pour corriger un exercice entier.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="press inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-bold text-brand shadow-lg"
            >
              Demander un compte
              <ArrowRight size={18} weight="bold" />
            </Link>
            <Link
              href="/bac"
              className="press rounded-full px-6 py-4 font-semibold text-white/90 hover:bg-white/10"
            >
              Voir les annales
            </Link>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}

/* ───────────────────────── Footer ───────────────────────── */

function Footer() {
  return (
    <footer className="px-5 pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-[var(--line)] pt-8 text-sm text-muted sm:flex-row">
        <Logo small />
        <span className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/bac/serie-c" className="hover:text-ink">
            Annales bac C
          </Link>
          <Link href="/bac/serie-d" className="hover:text-ink">
            Annales bac D
          </Link>
          <Link href="/chapitres" className="hover:text-ink">
            Chapitres
          </Link>
          <Link href="/confidentialite" className="hover:text-ink">
            Confidentialité
          </Link>
          <span>© {new Date().getFullYear()} BacUp</span>
        </span>
      </div>
    </footer>
  );
}
