import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export const Route = createFileRoute("/signup")({
  component: SignupRoute,
});

function SignupRoute() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Mock signup delay
    setTimeout(() => {
      login(email);
      
      // Get the redirect query param if it exists
      const searchParams = new URLSearchParams(window.location.search);
      const redirectUrl = searchParams.get("redirect") || "/";
      
      router.navigate({ to: redirectUrl as any });
    }, 1000);
  };

  return (
    <div className="dark-theme min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 selection:bg-primary/30">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-card p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
        
        {/* Background effect */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-fuchsia-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center">
            <Link to="/" className="font-display text-2xl tracking-tight">
              Platform<span className="text-gradient-accent">.</span>
            </Link>
            <h2 className="mt-6 text-3xl font-display tracking-tight text-white">Create an account</h2>
            <p className="mt-2 text-sm text-muted-foreground">Join today to access your courses</p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSignup}>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-white/80" htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/80" htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/80" htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password || !name}
              className="group relative flex w-full justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {loading ? "Creating account..." : "Sign up"}
              {!loading && (
                <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                  <FontAwesomeIcon icon={faArrowRight} className="size-4 opacity-70 group-hover:opacity-100 transition" />
                </span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary hover:text-primary/80 transition">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
