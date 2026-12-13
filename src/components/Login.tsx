import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { supabase } from "../lib/supabase";
import { Eye, EyeOff, ArrowRight, ShieldCheck, TrendingUp, Sparkles } from "lucide-react";

interface LoginProps {
  onLogin: (user: any) => void;
  onSwitchToSignup: () => void;
  onDemoLogin?: () => void;
}

export function Login({ onLogin, onSwitchToSignup, onDemoLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError || !data.user) {
        setError(authError?.message || "Login failed");
        return;
      }
      onLogin(data.user);
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-background px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-[420px]">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3.5 h-12 w-12 shrink-0 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-md">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            IPO Terminal
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mainboard &amp; SME IPO tracker, GMP &amp; UPI mandates
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Sign in to workspace
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Access PAN mandates, live IPO bids, and allotment status
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email address
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border-input bg-background px-3.5 text-sm text-foreground"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border-input bg-background px-3.5 pr-11 text-sm text-foreground"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-primary font-semibold text-primary-foreground hover:opacity-95"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          {onDemoLogin && (
            <div className="mt-3">
              <Button
                type="button"
                variant="outline"
                onClick={onDemoLogin}
                className="h-11 w-full rounded-xl border-border bg-accent/70 font-medium text-accent-foreground hover:bg-accent"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Explore Demo Investor Workspace
              </Button>
            </div>
          )}

          <div className="mt-5 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            New to IPO Terminal?{" "}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-semibold text-accent-foreground hover:underline"
            >
              Create an account
            </button>
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-accent-foreground" />
          SEBI ASBA &amp; UPI mandate workflow
        </p>
      </div>
    </main>
  );
}