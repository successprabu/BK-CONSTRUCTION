"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, LogOut } from "lucide-react";
import { Logo } from "../layout/Logo";

export function AdminBar({ user, active = "enquiries" }: { user: string; active?: "enquiries" | "projects" | "listings" | "media" }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <header className="sticky top-0 z-30 border-b hairline bg-page/85 backdrop-blur">
      <div className="container-bk flex h-20 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/admin" aria-label="Enquiries dashboard"><Logo className="h-11 w-auto" /></Link>
          <nav aria-label="Admin" className="flex flex-wrap gap-1 text-sm">
            {[
              ["enquiries", "/admin", "Enquiries"],
              ["projects", "/admin/projects", "Projects"],
              ["listings", "/admin/listings", "Homes for sale"],
              ["media", "/admin/media", "Website images"],
            ].map(([key, href, label]) => (
              <Link
                key={key}
                href={href}
                aria-current={active === key ? "page" : undefined}
                className={`rounded-md px-3 py-2 font-bold ${active === key ? "bg-brand/15 text-accent" : "text-muted hover:bg-alt hover:text-fg"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted/60 sm:inline">Signed in as {user}</span>
          <a href="/api/admin/export" className="inline-flex items-center gap-2 rounded-full border border-brand/50 px-4 py-2 text-sm text-accent hover:bg-brand hover:text-white">
            <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
          </a>
          <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-fg/20 px-4 py-2 text-sm text-fg/80 hover:border-fg">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}
