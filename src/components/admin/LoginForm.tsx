"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PointButton from "../ui/PointButton";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setError(json.error || "Login failed.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-6">
      <div>
        <label htmlFor="username" className="block text-xs uppercase tracking-[0.2em] text-stone/70">Username</label>
        <input id="username" name="username" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="block text-xs uppercase tracking-[0.2em] text-stone/70">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {error && <p role="alert" className="text-sm text-[#f0a37a]">{error}</p>}
      <PointButton type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</PointButton>
    </form>
  );
}
