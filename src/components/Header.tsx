import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Search, User, ShoppingBag, Menu, X } from "lucide-react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (window.location.pathname === "/") {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
      setMobileMenuOpen(false);
    } else {
      router.navigate({ to: "/" }).then(() => {
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      });
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-4 py-2.5 text-center text-sm font-medium text-white tracking-wide shadow-sm">
        Free lifetime updates on all digital products. <span className="font-bold underline decoration-white/50 underline-offset-2">Shop now.</span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-[#111] text-white shadow-sm transition-all duration-300">
        <div className="mx-auto flex h-16 lg:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Mobile Menu Button */}
          <div className="flex flex-1 items-center lg:hidden">
            <button
              type="button"
              className="-ml-2 p-2 text-white"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <Menu className="h-6 w-6" aria-hidden="true" strokeWidth={1.5} />
            </button>
          </div>

          {/* Logo */}
          <div className="flex lg:flex-1 justify-center lg:justify-start">
            <Link to="/" className="text-xl lg:text-2xl font-black tracking-tight text-white uppercase">
              Platform.
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:flex-1 lg:justify-center">
            <nav className="flex space-x-8 text-xs font-bold tracking-widest uppercase">
              <Link to="/" className="text-white hover:text-white/70 transition-colors">Home</Link>
              <a href="/" onClick={(e) => handleScroll(e, 'collection')} className="text-white hover:text-white/70 transition-colors">Catalog</a>
              <a href="/" onClick={(e) => handleScroll(e, 'about')} className="text-white hover:text-white/70 transition-colors">About</a>
            </nav>
          </div>

          {/* Right Icons */}
          <div className="flex flex-1 items-center justify-end space-x-4">
            <button className="text-white hover:text-white/70 transition-colors">
              <Search className="h-5 w-5" strokeWidth={2} />
            </button>
            <button className="hidden lg:block text-white hover:text-white/70 transition-colors">
              <User className="h-5 w-5" strokeWidth={2} />
            </button>
            <button className="group relative text-white hover:text-white/70 transition-colors">
              <ShoppingBag className="h-5 w-5" strokeWidth={2} />
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">
                0
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex w-4/5 max-w-sm flex-col bg-background pb-12 shadow-xl border-r border-border">
            <div className="flex px-4 pb-2 pt-5">
              <button
                type="button"
                className="-m-2 p-2 text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Close menu</span>
                <X className="h-6 w-6" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </div>
            <div className="space-y-6 px-4 py-6">
              <Link to="/" className="block p-2 text-base text-foreground hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <a href="/" onClick={(e) => handleScroll(e, 'collection')} className="block p-2 text-base text-foreground hover:bg-muted">Catalog</a>
              <a href="/" onClick={(e) => handleScroll(e, 'about')} className="block p-2 text-base text-foreground hover:bg-muted">About</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
