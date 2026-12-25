"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid username or password.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="surface-forest flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-ivory-100/15 bg-ivory-50 p-7 shadow-2xl sm:p-9">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-crimson-600 text-lg font-bold text-ivory-50"
            aria-hidden="true"
          >
            ल
          </span>
          <div>
            <p className="font-display text-lg font-bold leading-tight text-forest-950">
              {BRAND.name}
            </p>
            <p className="font-marathi text-xs text-earth-700">
              {BRAND.marathiName}
            </p>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-forest-800">
          <ShieldCheck className="h-4 w-4 text-meadow-600" aria-hidden="true" />
          <span>Private Administrator Access</span>
        </div>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-forest-950">
          Sign in to Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          Authorized administrator access only. Public registration is disabled.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-crimson-500/30 bg-crimson-100 px-4 py-3 text-sm font-medium text-crimson-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-username"
              className="block text-sm font-semibold text-forest-950"
            >
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-forest-950 shadow-inner transition-colors focus:border-forest-800 focus:outline-none"
              placeholder="Enter administrator username"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-forest-950"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 pr-11 text-sm text-forest-950 shadow-inner transition-colors focus:border-forest-800 focus:outline-none"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-forest-950"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? "Signing in…" : "Sign In"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-ivory-200 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-800 hover:text-crimson-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
