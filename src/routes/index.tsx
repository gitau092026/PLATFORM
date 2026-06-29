import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Menu, Sparkles, X } from "lucide-react";
import bookCover from "@/assets/book-cover.png";
import pdfAsset from "@/assets/guide.pdf.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Digital Product Profit System — Kenya Edition 2026" },
      {
        name: "description",
        content:
          "The complete A-to-Z blueprint Kenyans use to launch automated digital product businesses earning 100K+ KES per month. Instant M-Pesa & card checkout.",
      },
      { property: "og:title", content: "Digital Product Profit System — Kenya Edition" },
      {
        property: "og:description",
        content:
          "Build, launch and scale a digital product business in 30 days. Designed for the Kenyan market with M-Pesa funnels.",
      },
    ],
  }),
  component: LandingPage,
});

const PRICE_KES = 1499;
const PRICE_ORIGINAL = 4500;

const stats = [
  { value: "12", label: "Modules", icon: BookOpen },
  { value: "30", label: "Day Roadmap", icon: Sparkles },
  { value: "100K+", label: "KES Target / Mo", icon: ArrowRight },
  { value: "237", label: "Happy Buyers", icon: CheckCircle2 },
];

const features = [
  {
    title: "Pick a Profitable Kenyan Niche",
    body: "Identify hot, urgent problems Kenyans pay to solve — from NGO templates to KCSE revision packs — and avoid the broad niches that never sell.",
  },
  {
    title: "Build Your Product in 7 Days",
    body: "Use free AI tools to write, design, and package a polished PDF, template pack, or mini-course in a single week, even with zero prior experience.",
  },
  {
    title: "Automated M-Pesa Storefront",
    body: "Set up a 24/7 checkout that accepts M-Pesa and card payments, delivers the product instantly, and runs while you sleep.",
  },
  {
    title: "The M-Pesa DM Funnel",
    body: "Kenya's most powerful conversion strategy: turn a single TikTok or Instagram post into daily Till-number deposits using a simple DM script.",
  },
  {
    title: "Sales Copy That Kenyans Click",
    body: "Plug-and-play headlines, hooks and WhatsApp scripts that overcome the 'ni genuine?' objection and convert browsers into Buy Now taps.",
  },
  {
    title: "Scale Beyond 100K KES / Month",
    body: "Stack multiple products, build an email list that resells for you, and turn one offer into a multi-product digital empire.",
  },
];

declare global {
  interface Window {
    IntaSend?: new (opts: { publicAPIKey: string; live: boolean }) => {
      on: (event: string, cb: (results: unknown) => void) => ReturnType<Window["IntaSend"]>["on"] extends never ? never : ReturnType<NonNullable<Window["IntaSend"]>>;
    };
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
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
          <a href="#top" className="font-display text-xl tracking-tight">
            DPPS<span className="text-[oklch(0.68_0.18_150)]">.</span>
          </a>
          <nav className="hidden items-center gap-10 text-sm font-medium md:flex">
            <a href="#top" className="hover:opacity-70">Home</a>
            <a href="#preview" className="hover:opacity-70">Preview</a>
            <a href="#contact" className="hover:opacity-70">Contact</a>
          </nav>
          <a
            href="#buy"
            className="hidden rounded-full border border-foreground/15 bg-background px-6 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-foreground hover:text-background md:inline-flex"
          >
            Grab Now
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
          <div className="mx-6 rounded-2xl border border-border bg-card p-4 shadow-lg md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#top" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#preview" onClick={() => setMenuOpen(false)}>Preview</a>
              <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
              <a href="#buy" onClick={() => setMenuOpen(false)} className="rounded-full bg-primary px-4 py-2 text-center text-primary-foreground">Grab Now</a>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden pt-32 pb-16 lg:pt-40 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div>
            <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Digital Product
              <br />
              <span>Profit System</span>
              <span className="text-[oklch(0.68_0.18_150)]">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              The A-to-Z blueprint Kenyans use to launch automated digital product
              businesses earning <span className="font-semibold text-foreground">100K+ KES per month</span>.
              Crazy secrets, checklists & playbooks used by the top 3% of digital creators.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#buy"
                className="group inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-[0_18px_40px_-12px_oklch(0.18_0.04_260/0.55)] transition hover:translate-y-[-1px]"
              >
                Grab Your Copy Now
                <span className="grid size-7 place-items-center rounded-full bg-primary-foreground/15 transition group-hover:translate-x-1">
                  <ArrowRight className="size-4" />
                </span>
              </a>
              <div className="text-sm text-muted-foreground">
                <span className="line-through opacity-60">KES {PRICE_ORIGINAL.toLocaleString()}</span>{" "}
                <span className="font-bold text-foreground">KES {PRICE_KES.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-12">
              <p className="text-xs font-bold uppercase tracking-widest text-[oklch(0.68_0.18_60)]">
                Featured on:
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-6 text-sm font-semibold text-muted-foreground">
                <span className="rounded-md border border-border bg-card px-3 py-1.5">★ REVIEWS.io</span>
                <span className="rounded-md border border-border bg-card px-3 py-1.5">KENYA <span className="text-red-600">CNN</span></span>
                <span className="rounded-md border border-border bg-card px-3 py-1.5 text-[oklch(0.68_0.18_150)]">★ Trustpilot</span>
              </div>
            </div>
          </div>

          {/* Book pedestal */}
          <div className="relative mx-auto flex w-full max-w-md items-end justify-center lg:max-w-none">
            <img
              src={bookCover}
              alt="Digital Product Profit System book cover"
              width={1024}
              height={1280}
              className="relative z-10 max-h-[560px] w-auto drop-shadow-[0_40px_60px_oklch(0.18_0.04_260/0.35)]"
            />
            <div className="pedestal absolute bottom-0 left-1/2 z-0 h-16 w-[80%] -translate-x-1/2 rounded-[50%]" />
            <div className="absolute -bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-bold tracking-widest text-primary-foreground">
              360°
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-6 py-12 sm:grid-cols-4 lg:px-10">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col items-center text-center ${
                i < stats.length - 1 ? "sm:border-r sm:border-white/10" : ""
              }`}
            >
              <s.icon className="mb-3 size-8 opacity-80" strokeWidth={1.25} />
              <div className="font-display text-3xl sm:text-4xl">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-widest opacity-70">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* DISCOVERED CONTENT */}
      <section id="preview" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl sm:text-5xl">Discover the Content</h2>
            <p className="mt-4 text-muted-foreground">
              12 modules, a 30-day launch roadmap and the exact playbooks used to sell digital
              products in Kenya — built for M-Pesa, TikTok and the modern Kenyan buyer.
            </p>
          </div>

          <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-success text-success-foreground">
                  <CheckCircle2 className="size-4" strokeWidth={2.5} />
                </span>
                <div>
                  <h3 className="font-display text-lg">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT'S IN IT FOR YOU / CTA */}
      <section id="buy" className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 lg:grid-cols-[1.2fr_1fr] lg:px-10 lg:py-28">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">What&apos;s there for you?</h2>
            <p className="mt-4 max-w-xl text-white/70">
              Stop trading hours for shillings. Build once, sell forever. Instant access — pay
              with M-Pesa or card and the PDF is yours to download.
            </p>

            <ul className="mt-8 space-y-3 text-sm">
              {[
                "Instant download after payment (PDF, 28 pages)",
                "Free lifetime updates to future Kenya editions",
                "30-day action checklist & weekly roadmap",
                "Bonus: tools & community links appendix",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 text-[oklch(0.78_0.16_150)]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-8 text-foreground shadow-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              One-Time Payment
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-5xl">KES {PRICE_KES.toLocaleString()}</span>
              <span className="text-lg text-muted-foreground line-through">
                {PRICE_ORIGINAL.toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Save KES {(PRICE_ORIGINAL - PRICE_KES).toLocaleString()} — launch-week pricing.
            </p>

            {paid ? (
              <a
                href={downloadHref}
                download
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[oklch(0.55_0.16_150)] px-6 py-4 text-sm font-bold text-white shadow-lg"
              >
                Download your PDF
                <ArrowRight className="size-4" />
              </a>
            ) : (
              <>
                <button
                  className="intaSendPayButton mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-bold text-primary-foreground shadow-lg transition hover:translate-y-[-1px] disabled:opacity-60"
                  data-amount={PRICE_KES}
                  data-currency="KES"
                  data-email=""
                  data-first_name=""
                  data-last_name=""
                  data-country="KE"
                  disabled={!pubKey || loadingPay}
                >
                  {loadingPay ? "Processing…" : pubKey ? "Pay with M-Pesa / Card" : "Payments not configured"}
                  <ArrowRight className="size-4" />
                </button>
                {!pubKey && (
                  <p className="mt-3 text-xs text-destructive">
                    Add your IntaSend publishable key as <code>VITE_INTASEND_PUBLISHABLE_KEY</code> to enable checkout.
                  </p>
                )}
              </>
            )}
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Secure checkout by IntaSend • M-Pesa, Visa, Mastercard
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="border-t border-border py-10 text-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 lg:flex-row lg:px-10">
          <div className="font-display text-lg">
            DPPS<span className="text-[oklch(0.68_0.18_150)]">.</span>
          </div>
          <p className="text-muted-foreground">© {new Date().getFullYear()} Digital Product Profit System. Made in Kenya.</p>
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Back to top
          </Link>
        </div>
      </footer>
    </div>
  );
}
