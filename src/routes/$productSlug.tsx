import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { verifyAndSendEbook } from "../lib/payments";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleCheck,
  faBars,
  faShield,
  faXmark,
  faFilePdf,
  faBullseye,
  faBolt,
  faWandMagicSparkles,
  faRocket,
  faArrowTrendUp,
  faPalette,
  faCode,
  faMobile,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../context/AuthContext";
import { faTwitter, faInstagram, faTiktok } from "@fortawesome/free-brands-svg-icons";
import { supabase } from "../lib/supabase";

export const Route = createFileRoute("/$productSlug")({
  loader: async ({ params }) => {
    const { data, error } = await supabase.from("products").select("*").eq("slug", params.productSlug).single();
    if (error || !data) throw new Error("Product not found");
    return data;
  },
  head: ({ loaderData }) => {
    const product = loaderData as any;
    if (!product) {
      return { meta: [{ title: "Product Not Found" }] };
    }
    return {
      meta: [
        { title: `${product.title} ${product.subtitle}` },
        { name: "description", content: product.description },
        { property: "og:title", content: `${product.title} ${product.subtitle}` },
        { property: "og:description", content: product.description },
      ],
    };
  },
  component: ProductPage,
});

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

const iconMap: Record<string, any> = {
  bullseye: faBullseye,
  bolt: faBolt,
  shield: faShield,
  "wand-magic-sparkles": faWandMagicSparkles,
  rocket: faRocket,
  "arrow-trend-up": faArrowTrendUp,
  palette: faPalette,
  code: faCode,
  mobile: faMobile,
};

function ProductPage() {
  const product: any = Route.useLoaderData();
  
  const [currency, setCurrency] = useState<"USD" | "KES">("USD");
  const [menuOpen, setMenuOpen] = useState(false);
  const [paid, setPaid] = useState(false);
  const [loadingPay, setLoadingPay] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();

  const emailInputRef = useRef<HTMLInputElement>(null);
  const payButtonRef = useRef<HTMLButtonElement>(null);
  const emailRef = useRef("");

  const pubKey = (import.meta.env.VITE_INTASEND_PUBLISHABLE_KEY as string | undefined) ?? "";
  const liveMode = (import.meta.env.VITE_INTASEND_LIVE as string | undefined) === "true";

  useEffect(() => {
    fetch("https://get.geojs.io/v1/ip/country.json")
      .then((res) => res.json())
      .then((data) => {
        if (data.country === "KE") {
          setCurrency("KES");
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && product && localStorage.getItem(`${product.slug}_paid`) === "1") {
      setPaid(true);
    }
  }, [product]);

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
    if (!pubKey || !product) return;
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
            .on("COMPLETE", async (results: any) => {
              setLoadingPay(true);
              try {
                const checkoutId = results?.invoice_id || results?.tracking_id || "mock-transaction";
                const pdfUrl = window.location.origin + product.pdfAssetUrl;
                
                await verifyAndSendEbook({ 
                  data: { checkoutId, email: emailRef.current, pdfUrl }
                });
                
                localStorage.setItem(`${product.slug}_paid`, "1");
                setPaid(true);
              } catch (err) {
                console.error("Verification failed", err);
                alert("Payment received, but email delivery failed. Please contact support.");
              } finally {
                setLoadingPay(false);
              }
            })
            .on("FAILED", () => setLoadingPay(false))
            .on("IN-PROGRESS", () => setLoadingPay(true));
        } catch {
          // ignore
        }
      }
    }, 300);
    return () => clearInterval(t);
  }, [pubKey, liveMode, product]);

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <h1 className="text-4xl font-bold text-foreground">Product Not Found</h1>
          <p className="mt-4 text-muted-foreground">The product you are looking for does not exist.</p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activePrice = currency === "KES" ? product.priceKes : product.priceUsd;
  const activeOriginalPrice = currency === "KES" ? product.originalPriceKes : product.originalPriceUsd;
  const currencySymbol = currency === "KES" ? "Ksh " : "$";
  const savingsPercent = Math.round(((activeOriginalPrice - activePrice) / activeOriginalPrice) * 100);

  return (
    <div className="dark-theme min-h-screen bg-background text-foreground antialiased selection:bg-primary/30">
      {/* NAV */}
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-6 sm:py-6 lg:px-10">
          <Link to="/" className="font-display text-xl tracking-tight">
            Platform<span className="text-gradient-accent">.</span>
          </Link>
          <nav className="hidden items-center gap-10 text-sm font-medium text-muted-foreground md:flex">
            <a href="#top" className="transition hover:text-foreground">Product</a>
            <a href="#preview" className="transition hover:text-foreground">Inside</a>
            <a href="#buy" className="transition hover:text-foreground">Pricing</a>
          </nav>
          <a
            href="#buy"
            className="hidden rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-[0_0_20px_oklch(0.58_0.22_275/0.4)] transition hover:bg-primary/90 md:inline-flex"
          >
            Get it now
          </a>
          <button
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-md p-2 md:hidden"
          >
            {menuOpen ? <FontAwesomeIcon icon={faXmark} className="size-5" /> : <FontAwesomeIcon icon={faBars} className="size-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="mx-6 rounded-2xl border border-white/10 bg-card/80 p-4 shadow-2xl backdrop-blur md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#top" onClick={() => setMenuOpen(false)}>Product</a>
              <a href="#preview" onClick={() => setMenuOpen(false)}>Inside</a>
              <a href="#buy" onClick={() => setMenuOpen(false)}>Pricing</a>
              <a
                href="#buy"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-primary px-4 py-2 text-center text-primary-foreground"
              >
                Get it now
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28">
        <div className="aurora pointer-events-none absolute inset-x-0 -top-40 h-[600px]" />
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
              <FontAwesomeIcon icon={iconMap[product.features[0]?.icon] || faShield} className="size-3" />
              Limited Edition Guide
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[0.95] tracking-tight sm:mt-6 sm:text-6xl lg:text-7xl">
              <span className="text-gradient-hero">{product.title}</span>
              <br />
              <span className="text-gradient-accent">{product.subtitle}</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-6 sm:text-base lg:text-lg">
              {product.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10 sm:gap-5">
              <a
                href="#buy"
                className="group inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_20px_60px_-15px_oklch(0.58_0.22_275/0.7)] transition hover:-translate-y-0.5 sm:px-7 sm:py-4"
              >
                Grab Your Copy
                <span className="grid size-7 place-items-center rounded-full bg-white/15 transition group-hover:translate-x-1">
                  <FontAwesomeIcon icon={faArrowRight} className="size-4" />
                </span>
              </a>
              <div className="flex items-baseline gap-2 text-sm">
                <span className="text-muted-foreground line-through">{currencySymbol}{activeOriginalPrice}</span>
                <span className="font-display text-2xl text-foreground">{currencySymbol}{activePrice}</span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[oklch(0.78_0.18_155)] sm:text-xs">
                  Save {savingsPercent}%
                </span>
              </div>
            </div>
            <div className="mt-8 flex items-center gap-4 text-xs text-muted-foreground sm:mt-10">
              <div className="flex shrink-0 -space-x-2">
                {[
                  "https://randomuser.me/api/portraits/women/44.jpg",
                  "https://randomuser.me/api/portraits/men/32.jpg",
                  "https://randomuser.me/api/portraits/women/68.jpg",
                  "https://randomuser.me/api/portraits/men/46.jpg",
                ].map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Customer"
                    className="size-8 rounded-full border-2 border-background object-cover"
                  />
                ))}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-semibold text-foreground">
                  <span className="text-[#f59e0b] tracking-widest text-[14px]">★★★★★</span>
                  <span>4.9 / 5</span>
                </div>
                <div className="truncate mt-0.5">Loved by 5,200+ customers worldwide</div>
              </div>
            </div>
          </div>

          <div className="relative order-1 mx-auto flex w-full max-w-xs items-end justify-center sm:max-w-sm lg:order-2 lg:max-w-none">
            <div className="pedestal absolute bottom-0 left-1/2 z-0 h-24 w-[90%] -translate-x-1/2 rounded-[50%] sm:h-32" />
            <img
              src={product.coverImage}
              alt={`${product.title} cover`}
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
            {product.stats.map((s: any) => (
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
              <span className="text-gradient-accent">succeed & grow</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {product.features.map((f: any) => {
              return (
                <div
                  key={f.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-card/50 p-5 backdrop-blur transition hover:border-white/20 hover:bg-card/80 sm:p-6"
                >
                  <div
                    className={`mb-5 inline-flex size-11 items-center justify-center rounded-xl border ${accentMap[f.accent]}`}
                  >
                    <FontAwesomeIcon icon={iconMap[f.icon] || faShield} className="size-5" />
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
                  Pay once with your card. The files are yours instantly — and free lifetime
                  updates come with it.
                </p>

                <ul className="mt-6 space-y-3 text-sm sm:mt-7">
                  {product.benefits.map((t: string) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                        <FontAwesomeIcon icon={faCircleCheck} className="size-3.5" />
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
                      <span className="font-display text-4xl text-white sm:text-5xl">{currencySymbol}{activePrice}</span>
                      <span className="text-sm text-white/60 line-through">{currencySymbol}{activeOriginalPrice}</span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white sm:px-3">
                    -{savingsPercent}%
                  </span>
                </div>

                {paid ? (
                  <div className="mt-7 flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-center shadow-xl">
                    <FontAwesomeIcon icon={faCircleCheck} className="size-6 text-success" />
                    <p className="text-sm font-bold text-[oklch(0.42_0.20_280)]">
                      Success! Your files have been sent to your email.
                    </p>
                    <p className="text-xs text-muted-foreground/80">
                      Check your inbox (and spam folder) for {emailRef.current}.
                    </p>
                  </div>
                ) : (
                  <div className="mt-7 flex flex-col gap-3">
                    {product.type === "Video Course" && !user ? (
                      <div className="flex flex-col gap-4">
                        <p className="text-sm text-center text-white/80">
                          Please create an account to access this course.
                        </p>
                        <button
                          onClick={() => {
                            router.navigate({ to: `/signup?redirect=/${product.slug}` as any });
                          }}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-white shadow-[0_0_20px_oklch(0.58_0.22_275/0.4)] transition hover:-translate-y-0.5"
                        >
                          Create an account
                          <FontAwesomeIcon icon={faArrowRight} className="size-4" />
                        </button>
                        <button
                          onClick={() => {
                            router.navigate({ to: `/login?redirect=/${product.slug}` as any });
                          }}
                          className="text-xs text-white/70 hover:text-white transition underline-offset-4 hover:underline"
                        >
                          Already have an account? Sign in
                        </button>
                      </div>
                    ) : (
                      <>
                        {user && (
                          <div className="mb-2 text-sm text-center text-white font-medium bg-white/10 rounded-lg py-2 border border-white/20">
                            Logged in as {user.user_metadata?.name || 'User'} ({user.email})
                          </div>
                        )}
                        <input 
                          ref={emailInputRef}
                          type="email"
                          defaultValue={user ? user.email : ""}
                          placeholder="Enter your email address (required)"
                          onChange={() => {
                             const val = emailInputRef.current?.value || "";
                             emailRef.current = val;
                             if (payButtonRef.current) {
                               if (val) {
                                 payButtonRef.current.dataset.email = val;
                               } else {
                                 delete payButtonRef.current.dataset.email;
                               }
                             }
                          }}
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-white/40 focus:outline-none focus:ring-1 focus:ring-white/40"
                        />
                        <button
                          ref={payButtonRef}
                          className="intaSendPayButton inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-bold text-[oklch(0.42_0.20_280)] shadow-xl transition hover:-translate-y-0.5 disabled:opacity-60"
                          data-amount={activePrice}
                          data-currency={currency}
                          data-email={user ? user.email : undefined}
                          disabled={loadingPay || (product.type === "Video Course" && !user)}
                        >
                          {loadingPay ? "Processing & Sending…" : "Unlock Instant Access"}
                          <FontAwesomeIcon icon={faArrowRight} className="size-4" />
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
                  <FontAwesomeIcon icon={faShield} className="size-3" />
                  Secure checkout via IntaSend
                </div>
                <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                  {["M-PESA", "VISA"].map((b) => (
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
      <footer id="contact" className="relative mt-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] pt-16 pb-10 text-sm sm:pt-24 lg:pt-32 text-white">
        <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[300px] opacity-30" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            <div className="lg:col-span-2">
              <Link to="/" className="font-display text-2xl tracking-tight">
                Platform<span className="text-gradient-accent">.</span>
              </Link>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
                Providing top-tier digital products to accelerate your growth and success.
              </p>
              <div className="mt-6 flex items-center gap-4">
                <a href="#" className="grid size-10 place-items-center rounded-full bg-white/5 text-muted-foreground transition hover:bg-white/10 hover:text-foreground">
                  <FontAwesomeIcon icon={faTwitter} className="size-4" />
                </a>
                <a href="#" className="grid size-10 place-items-center rounded-full bg-white/5 text-muted-foreground transition hover:bg-white/10 hover:text-foreground">
                  <FontAwesomeIcon icon={faInstagram} className="size-4" />
                </a>
                <a href="#" className="grid size-10 place-items-center rounded-full bg-white/5 text-muted-foreground transition hover:bg-white/10 hover:text-foreground">
                  <FontAwesomeIcon icon={faTiktok} className="size-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-foreground">Navigation</h4>
              <ul className="mt-4 space-y-3 text-muted-foreground">
                <li><Link to="/" className="transition hover:text-foreground">All Products</Link></li>
                <li><a href="#top" className="transition hover:text-foreground">Product Detail</a></li>
                <li><a href="#buy" className="transition hover:text-foreground">Pricing</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground">Legal</h4>
              <ul className="mt-4 space-y-3 text-muted-foreground">
                <li><a href="#" className="transition hover:text-foreground">Terms of Service</a></li>
                <li><a href="#" className="transition hover:text-foreground">Privacy Policy</a></li>
                <li><a href="#" className="transition hover:text-foreground">Refund Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
            <p className="text-muted-foreground text-xs sm:text-sm">
              © {new Date().getFullYear()} Platform. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              <span className="flex size-2 rounded-full bg-success/80 shadow-[0_0_8px_oklch(0.74_0.18_155/0.8)]"></span>
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Systems Operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
