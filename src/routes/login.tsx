import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export const Route = createFileRoute("/login")({
  component: LoginRoute,
});

function LoginRoute() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    
    const { error } = await login(email);
    setLoading(false);
    
    if (error) {
      setMessage("Error: " + error.message);
    } else {
      setMessage("Check your email for the login link!");
    }
  };

  return (
    <div className="dark-theme min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 selection:bg-primary/30">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-card p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
        
        {/* Background effect */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center">
            <Link to="/" className="font-display text-2xl tracking-tight">
              Platform<span className="text-gradient-accent">.</span>
            </Link>
            <h2 className="mt-6 text-3xl font-display tracking-tight text-white">Welcome back</h2>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to your account to continue</p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4">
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

            </div>
            {message && <div className="text-sm text-center font-medium text-primary bg-primary/10 rounded-md p-3">{message}</div>}

            <button
              type="submit"
              disabled={loading || !email}
              className="group relative flex w-full justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {loading ? "Sending link..." : "Send Magic Link"}
              {!loading && (
                <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                  <FontAwesomeIcon icon={faArrowRight} className="size-4 opacity-70 group-hover:opacity-100 transition" />
                </span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:text-primary/80 transition">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
