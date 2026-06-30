import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { ArrowRight, Zap, RefreshCcw, ShieldCheck, LifeBuoy } from "lucide-react";
import { Header } from "../components/Header";
import studentWorkingImg from "@/assets/student-working.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Premium Digital Products | Home" },
      {
        name: "description",
        content: "Explore our collection of premium digital products and blueprints.",
      },
    ],
  }),
  component: ShopifyHome,
});

function ShopifyHome() {
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filteredProducts = activeFilter === "All" 
    ? products 
    : products.filter((p: any) => p.type === activeFilter);
  
  const categories = ["All", "E-Book", "Video Course", "Masterclass"];

  return (
    <div className="min-h-screen bg-background text-foreground antialiased flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <div className="w-full bg-[#111] pt-16 pb-24 sm:pt-20 sm:pb-32 lg:pt-24 lg:pb-40 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="max-w-3xl text-left z-10">
                <div className="mb-6 h-[2px] w-12 bg-white" />
                <h1 className="text-5xl lg:text-7xl font-black tracking-tighter text-white uppercase leading-[0.9]">
                  Let's Level Up<br />Your Game
                </h1>
                <p className="mt-8 text-base lg:text-lg text-white/80 leading-relaxed max-w-xl font-medium">
                  Premium blueprints, masterclasses, and systems designed to help you launch and scale your online business.
                </p>
                <div className="mt-10">
                  <a
                    href="/"
                    onClick={(e) => handleScroll(e, 'collection')}
                    className="inline-block rounded-full bg-gradient-to-r from-primary to-secondary px-8 py-3.5 text-xs font-black tracking-widest text-white uppercase hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                  >
                    Shop Now
                  </a>
                </div>
              </div>
              
              <div className="relative hidden lg:block z-0">
                <img 
                  src={studentWorkingImg} 
                  alt="Student working online" 
                  className="w-full h-auto max-w-[600px] object-contain animate-float drop-shadow-2xl ml-auto mix-blend-lighten"
                  style={{ 
                    maskImage: 'radial-gradient(circle at center, black 50%, transparent 80%)',
                    WebkitMaskImage: 'radial-gradient(circle at center, black 50%, transparent 80%)'
                  }}
                />
                {/* Optional glow effect behind image */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-white/5 rounded-full blur-[100px] -z-10" />
              </div>
            </div>
          </div>
        </div>

        {/* Featured Collection */}
        <section id="collection" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-6">
            <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-foreground">Featured Collection</h2>
            
            {/* Category Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveFilter(category)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 shadow-sm ${
                    activeFilter === category 
                      ? "bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 text-white shadow-md scale-105" 
                      : "bg-white text-muted-foreground border border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:text-foreground"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-10 xl:gap-x-12 mt-6">
            {isLoading && <div className="col-span-full text-center text-gray-500 py-12">Loading products...</div>}
            {filteredProducts.map((product: any) => (
              <div key={product.slug} className="group relative flex flex-col bg-white rounded-3xl p-4 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-gray-50 transition-opacity">
                  <img
                    src={product.coverImage}
                    alt={product.title}
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Type Badge */}
                  <div className={`absolute top-4 left-4 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-md backdrop-blur-md ${
                    product.type === 'E-Book' ? 'bg-cyan-500/90' :
                    product.type === 'Video Course' ? 'bg-violet-600/90' :
                    'bg-fuchsia-600/90'
                  }`}>
                    {product.type}
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-1.5 px-2">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-violet-600 transition-colors line-clamp-1">
                    <Link to="/$productSlug" params={{ productSlug: product.slug }}>
                      <span aria-hidden="true" className="absolute inset-0" />
                      {product.title} {product.subtitle}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black text-gray-900">${product.priceUsd.toFixed(2)}</span>
                    <span className="text-sm font-medium text-gray-400 line-through">${product.originalPriceUsd.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 flex justify-center">
            <a href="/" onClick={(e) => handleScroll(e, 'collection')} className="inline-block rounded-full bg-primary px-10 py-3.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
              View all
            </a>
          </div>
        </section>

        {/* Value Props */}
        <section className="border-t border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
              {[
                { name: 'Instant delivery', description: 'Get access to your files immediately after checkout.', icon: Zap },
                { name: 'Lifetime updates', description: 'Free updates to future editions of the products you buy.', icon: RefreshCcw },
                { name: 'Secure checkout', description: 'Your payment information is processed securely.', icon: ShieldCheck },
                { name: 'Premium support', description: 'Access to community and direct email support.', icon: LifeBuoy },
              ].map((perk) => (
                <div key={perk.name} className="group flex flex-col items-center sm:items-start text-center sm:text-left rounded-2xl p-6 transition-all hover:bg-accent/50 border border-transparent hover:border-border">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 shadow-sm group-hover:shadow-md">
                    <perk.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-foreground">{perk.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{perk.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="about" className="bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white pt-16 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
            <div className="md:col-span-4">
              <span className="text-xl font-bold tracking-tight text-white">PLATFORM</span>
              <p className="mt-4 text-sm text-white/70 leading-relaxed max-w-sm">
                Elevating creators and entrepreneurs with premium digital systems and blueprints.
              </p>
            </div>
            
            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase">Quick Links</h3>
              <ul className="mt-6 space-y-4 text-sm">
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">Search</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            
            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase">Policies</h3>
              <ul className="mt-6 space-y-4 text-sm">
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors">Refund Policy</a></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase">Subscribe to our emails</h3>
              <form className="mt-6">
                <div className="flex max-w-md border border-white/20 focus-within:border-white focus-within:ring-1 focus-within:ring-white transition-all rounded-sm overflow-hidden">
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    className="w-full bg-black/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center px-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
              </form>
            </div>
          </div>
          
          <div className="mt-16 flex flex-col md:flex-row items-center justify-between border-t border-white/10 pt-8">
            <p className="text-xs text-white/50">
              &copy; {new Date().getFullYear()}, <a href="/" className="hover:text-white transition-colors">Platform</a>. Powered by IntaSend
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
