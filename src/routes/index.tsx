import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Menu,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import bookCover from "@/assets/book-cover.png";
import pdfAsset from "@/assets/guide.pdf.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Digital Product Profit System — Global Edition 2026" },
      {
        name: "description",
        content:
          "The complete A-to-Z blueprint creators use to launch automated digital product businesses earning $5,000+ USD per month. Instant card checkout.",
      },
      { property: "og:title", content: "Digital Product Profit System — Global Edition" },
      {
        property: "og:description",
        content:
          "Build, launch and scale a digital product business in 30 days. A modern playbook for selling digital products worldwide.",
      },
    ],
  }),
  component: LandingPage,
});

const PRICE_USD = 12;
const PRICE_ORIGINAL = 35;

const stats = [
  { value: "5.2k+", label: "Students" },
  { value: "4.9/5", label: "Rating" },
  { value: "12", label: "Modules" },
  { value: "$5K+", label: "Monthly Target" },
];

const features = [
  {
    icon: Target,
    accent: "indigo",
    title: "Pick a Profitable Niche",
    body: "Identify hot, urgent problems people pay to solve and avoid the broad niches that never sell.",
  },
  {
    icon: Zap,
    accent: "cyan",
    title: "Build in 7 Days",
    body: "Use free AI tools to write, design and package a polished PDF or template pack in a single week.",
  },
  {
    icon: ShieldCheck,
    accent: "emerald",
    title: "Automated Card Storefront",
    body: "A 24/7 checkout that accepts Visa, Mastercard and Amex and delivers the product instantly.",
  },
  {
    icon: Sparkles,
    accent: "violet",
    title: "DM-to-Checkout Funnel",
    body: "Turn one TikTok or Instagram post into daily card deposits with a single proven DM script.",
  },
  {
    icon: Rocket,
    accent: "indigo",
    title: "Sales Copy That Converts",
    body: "Plug-and-play headlines, hooks and scripts that overcome the \"is this legit?\" objection.",
  },
  {
    icon: TrendingUp,
    accent: "cyan",
    title: "Scale Beyond $5K / Month",
    body: "Stack multiple products and build an email list that resells for you on autopilot.",
  },
];

const accentMap: Record<string, string> = {
  indigo: "bg-[oklch(0.58_0.22_275/0.12)] text-[oklch(0.78_0.18_275)] border-[oklch(0.58_0.22_275/0.25)]",
  cyan: "bg-[oklch(0.74_0.16_200/0.12)] text-[oklch(0.82_0.14_200)] border-[oklch(0.74_0.16_200/0.25)]",
  emerald: "bg-[oklch(0.74_0.18_155/0.12)] text-[oklch(0.82_0.16_155)] border-[oklch(0.74_0.18_155/0.25)]",
  violet: "bg-[oklch(0.62_0.22_300/0.12)] text-[oklch(0.78_0.18_300)] border-[oklch(0.62_0.22_300/0.25)]",
};

declare global {
  interface Window {
    IntaSend?: unknown;
  }
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paid, setPaid] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);
  const pubKey = (import.meta.env.VITE_INTASEND_PUBLISHABLE_KEY as string | undefined) ?? "";
  const liveMode = (import.meta.env.VITE_INTASEND_LIVE as string | undefined) === "true";

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("dpps_paid") === "1") {
      setPaid(true);
    }
  }, []);

  useEffect(() => {
    if (!pubKey) return;
    if (document.getElementById("intasend-sdk")) return;
    const s = document.createElement("script");
    s.id = "intasend-sdk";
    s.src = "https://unpkg.com/intasend-inlinejs-sdk@3.0.4/build/intasend-inline.js";
    s.async = true;
    document.body.appendChild(s);
  }, [pubKey]);

  useEffect(() => {
    if (!pubKey) return;
    const t = setInterval(() => {
      if (window.IntaSend) {
        clearInterval(t);
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const intasend: any = new (window as any).IntaSend({
            publicAPIKey: pubKey,
            live: liveMode,
          });
          intasend
            .on("COMPLETE", () => {
              localStorage.setItem("dpps_paid", "1");
              setPaid(true);
              setLoadingPay(false);
            })
            .on("FAILED", () => setLoadingPay(false))
            .on("IN-PROGRESS", () => setLoadingPay(true));
        } catch {
          // ignore
        }
      }
    }, 300);
    return () => clearInterval(t);
  }, [pubKey, liveMode]);

  const downloadHref = pdfAsset.url;

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/30">
      {/* NAV */}
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-6 sm:py-6 lg:px-10">
          <a href="#top" className="font-display text-xl tracking-tight">
            DPPS<span className="text-gradient-accent">.</span>
          </a>
          <nav className="hidden items-center gap-10 text-sm font-medium text-muted-foreground md:flex">
            <a href="#top" className="transition hover:text-foreground">Home</a>
            <a href="#preview" className="transition hover:text-foreground">Inside</a>
            <a href="#buy" className="transition hover:text-foreground">Pricing</a>
          </nav>
          <a
            href="#buy"
            className="hidden rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-foreground backdrop-blur transition hover:border-white/25 hover:bg-white/10 md:inline-flex"
          >
            Get the guide
          </a>
          <button
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-md p-2 md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="mx-6 rounded-2xl border border-white/10 bg-card/80 p-4 shadow-2xl backdrop-blur md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#top" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#preview" onClick={() => setMenuOpen(false)}>Inside</a>
              <a href="#buy" onClick={() => setMenuOpen(false)}>Pricing</a>
              <a
                href="#buy"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-primary px-4 py-2 text-center text-primary-foreground"
              >
                Get the guide
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28">
        {/* Aurora glow */}
        <div className="aurora pointer-events-none absolute inset-x-0 -top-40 h-[600px]" />
        {/* Grid background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, oklch(1 0 0 / 0.3) 1px, transparent 1px), linear-gradient(to bottom, oklch(1 0 0 / 0.3) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            maskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 70%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:gap-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">
          <div className="order-2 lg:order-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[oklch(0.78_0.18_275)] sm:text-[11px]">
              <Sparkles className="size-3" />
              Limited Edition Guide
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[0.95] tracking-tight sm:mt-6 sm:text-6xl lg:text-7xl">
              <span className="text-gradient-hero">Digital Product</span>
              <br />
              <span className="text-gradient-accent">Profit System</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-6 sm:text-base lg:text-lg">
              The A-to-Z blueprint creators use to launch automated digital product
              businesses earning{" "}
              <span className="font-semibold text-foreground">$5,000+ USD per month</span> —
              built for TikTok, Instagram and the modern online buyer.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10 sm:gap-5">
              <a
                href="#buy"
                className="group inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_20px_60px_-15px_oklch(0.58_0.22_275/0.7)] transition hover:-translate-y-0.5 sm:px-7 sm:py-4"
              >
                Grab Your Copy
                <span className="grid size-7 place-items-center rounded-full bg-white/15 transition group-hover:translate-x-1">
                  <ArrowRight className="size-4" />
                </span>
              </a>
              <div className="flex items-baseline gap-2 text-sm">
                <span className="text-muted-foreground line-through">${PRICE_ORIGINAL}</span>
                <span className="font-display text-2xl text-foreground">${PRICE_USD}</span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[oklch(0.78_0.18_155)] sm:text-xs">
                  Save {Math.round(((PRICE_ORIGINAL - PRICE_USD) / PRICE_ORIGINAL) * 100)}%
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4 text-xs text-muted-foreground sm:mt-10">
              <div className="flex shrink-0 -space-x-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="size-7 rounded-full border-2 border-background bg-gradient-to-br from-[oklch(0.58_0.22_275)] to-[oklch(0.74_0.16_200)]"
                  />
                ))}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-foreground">★★★★★ 4.9 / 5</div>
                <div className="truncate">Loved by 5,200+ creators worldwide</div>
              </div>
            </div>
          </div>

          {/* Book mockup */}
          <div className="relative order-1 mx-auto flex w-full max-w-xs items-end justify-center sm:max-w-sm lg:order-2 lg:max-w-none">
            <div className="pedestal absolute bottom-0 left-1/2 z-0 h-24 w-[90%] -translate-x-1/2 rounded-[50%] sm:h-32" />
            <img
              src={bookCover}
              alt="Digital Product Profit System book cover"
              width={1024}
              height={1280}
              className="relative z-10 max-h-[360px] w-auto -rotate-3 drop-shadow-[0_40px_60px_oklch(0.08_0.02_270/0.7)] transition-transform duration-700 hover:rotate-0 sm:max-h-[460px] lg:max-h-[560px]"
            />
            <div className="absolute right-0 top-4 z-20 rounded-full border border-white/15 bg-card/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-foreground backdrop-blur sm:right-2 sm:top-8 sm:px-3 sm:text-[10px]">
              2026 Edition
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="relative">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl sm:grid-cols-4 sm:rounded-3xl">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-card/40 px-4 py-6 text-center sm:px-6 sm:py-8"
              >
                <div className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
                  {s.value}
                </div>
                <div className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground sm:text-[10px] sm:tracking-[0.2em]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="preview" className="py-16 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground sm:text-[11px] sm:tracking-[0.2em]">
              What's Inside
            </span>
            <h2 className="mt-5 font-display text-3xl tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
              <span className="text-gradient-hero">Everything you need to</span>
              <br />
              <span className="text-gradient-accent">launch & profit</span>
            </h2>
            <p className="mt-4 text-sm text-muted-foreground sm:mt-5 sm:text-base">
              12 modules, a 30-day launch roadmap and the exact playbooks used to sell digital
              products worldwide.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-card/50 p-5 backdrop-blur transition hover:border-white/20 hover:bg-card/80 sm:p-6"
                >
                  <div
                    className={`mb-5 inline-flex size-11 items-center justify-center rounded-xl border ${accentMap[f.accent]}`}
                  >
                    <Icon className="size-5" strokeWidth={2} />
                  </div>
                  <h3 className="font-display text-lg text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {f.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA / BUY */}
      <section id="buy" className="relative overflow-hidden pb-20 sm:pb-28">
        <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[500px]" />
        <div className="relative mx-auto max-w-5xl px-5 sm:px-6 lg:px-10">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-card/80 via-card/50 to-card/80 p-1 backdrop-blur-xl shadow-[0_40px_120px_-20px_oklch(0.58_0.22_275/0.4)] sm:rounded-[2.5rem]">
            <div className="grid items-center gap-8 rounded-[1.4rem] bg-background/40 p-6 backdrop-blur sm:gap-10 sm:rounded-[2.3rem] sm:p-8 md:grid-cols-[1.1fr_1fr] md:p-12">
              <div>
                <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[oklch(0.78_0.18_275)] sm:text-[11px] sm:tracking-[0.2em]">
                  Launch-week pricing
                </span>
                <h3 className="mt-4 font-display text-3xl tracking-tight sm:mt-5 sm:text-4xl lg:text-5xl">
                  <span className="text-gradient-hero">Ready to start?</span>
                </h3>
                <p className="mt-3 text-sm text-muted-foreground sm:mt-4 sm:text-base">
                  Pay once with your card. The PDF is yours instantly — and free lifetime
                  updates come with it.
                </p>

                <ul className="mt-6 space-y-3 text-sm sm:mt-7">
                  {[
                    "Instant download after payment (PDF, 28 pages)",
                    "Free lifetime updates to future editions",
                    "30-day action checklist & weekly roadmap",
                    "Bonus: tools & community links appendix",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                        <CheckCircle2 className="size-3.5" strokeWidth={3} />
                      </span>
                      <span className="text-foreground/90">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[oklch(0.58_0.22_275)] to-[oklch(0.42_0.20_280)] p-5 shadow-[0_30px_80px_-15px_oklch(0.58_0.22_275/0.55)] sm:rounded-3xl sm:p-7">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70 sm:tracking-[0.2em]">
                      One-time payment
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-4xl text-white sm:text-5xl">${PRICE_USD}</span>
                      <span className="text-sm text-white/60 line-through">${PRICE_ORIGINAL}</span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white sm:px-3">
                    -{Math.round(((PRICE_ORIGINAL - PRICE_USD) / PRICE_ORIGINAL) * 100)}%
                  </span>
                </div>

                {paid ? (
                  <a
                    href={downloadHref}
                    download
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-[oklch(0.42_0.20_280)] shadow-xl transition hover:-translate-y-0.5"
                  >
                    <Download className="size-4" />
                    Download your PDF
                  </a>
                ) : (
                  <>
                    <button
                      className="intaSendPayButton mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-[oklch(0.42_0.20_280)] shadow-xl transition hover:-translate-y-0.5 disabled:opacity-60"
                      data-amount={PRICE_USD}
                      data-currency="USD"
                      data-email=""
                      data-first_name=""
                      data-last_name=""
                      data-country="US"
                      disabled={!pubKey || loadingPay}
                    >
                      {loadingPay
                        ? "Processing…"
                        : pubKey
                        ? "Unlock Instant Access"
                        : "Payments not configured"}
                      <ArrowRight className="size-4" />
                    </button>
                    {!pubKey && (
                      <p className="mt-3 text-xs text-white/80">
                        Add <code className="rounded bg-white/10 px-1">VITE_INTASEND_PUBLISHABLE_KEY</code> to enable checkout.
                      </p>
                    )}
                  </>
                )}

                <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
                  <ShieldCheck className="size-3" />
                  Secure checkout via IntaSend
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  {["VISA", "MC", "AMEX"].map((b) => (
                    <span
                      key={b}
                      className="rounded-md border border-white/15 bg-white/10 px-2 py-1 text-[9px] font-bold tracking-widest text-white"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="border-t border-white/10 py-10 text-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center sm:px-6 lg:flex-row lg:px-10 lg:text-left">
          <div className="font-display text-lg">
            DPPS<span className="text-gradient-accent">.</span>
          </div>
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} Digital Product Profit System. Built for global creators.
          </p>
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Back to top
          </Link>
        </div>
      </footer>
    </div>
  );
}
