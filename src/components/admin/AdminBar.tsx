"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, LogOut } from "lucide-react";
import { Logo } from "../layout/Logo";

export function AdminBar({ user }: { user: string }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <header className="sticky top-0 z-30 border-b hairline bg-black/85 backdrop-blur">
      <div className="container-bk flex h-20 items-center justify-between gap-4">
        <Link href="/admin" aria-label="Enquiries dashboard"><Logo /></Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-stone/60 sm:inline">Signed in as {user}</span>
          <a href="/api/admin/export" className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-black">
            <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
          </a>
          <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-ivory/20 px-4 py-2 text-sm text-ivory/80 hover:border-ivory">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}
