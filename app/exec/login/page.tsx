"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** Exec sign-in for the transfer confirmation queue. */
export default function ExecLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/exec/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }
      router.replace("/exec/queue");
    } catch {
      setError("Could not reach the desk. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container-x flex min-h-[70vh] items-center justify-center py-16">
      <div className="card relative w-full max-w-md overflow-hidden p-6 md:p-8">
        <div className="orb -right-10 -top-10 h-32 w-32 bg-ember/30" />
        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-flare">
          Transfer confirmation portal
        </p>
        <h1 className="display mt-3 text-3xl">Exec sign-in.</h1>
        <p className="mt-2 text-xs leading-relaxed text-mist">
          Only the exec emails on the founder&apos;s list can open the queue. Every approval is
          recorded against the signed-in address.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          <div>
            <label className="label" htmlFor="exec-email">
              Exec email
            </label>
            <input
              id="exec-email"
              type="email"
              className="input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@gmail.com"
              autoComplete="email"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="exec-password">
              Password
            </label>
            <input
              id="exec-password"
              type="password"
              className="input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>
          {error && (
            <p className="rounded-lg border border-flare/30 bg-flare/[0.08] px-3 py-2 text-[11px] text-flare">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-50">
            {busy ? "Checking…" : "Open the queue"}
          </button>
        </form>

        <Link
          href="/"
          className="mt-4 block text-center font-mono text-[9px] uppercase tracking-widest text-mist hover:text-cream"
        >
          ← Back to the vault
        </Link>
      </div>
    </section>
  );
}
