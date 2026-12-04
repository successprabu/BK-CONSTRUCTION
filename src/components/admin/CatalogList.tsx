"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, ExternalLink, Image as ImageIcon, Pencil, Star, Trash2 } from "lucide-react";
import { SECTIONS, type SectionKey } from "@/lib/admin-sections";

export type Row = {
  slug: string;
  title: string;
  type: string;
  badge: string;
  status?: string;
  hidden: boolean;
  featured?: boolean;
  placeholder: boolean;
  cover: string;
};

const TYPE: Record<string, string> = { apartment: "Apartment", house: "Independent house", villa: "Villa", commercial: "Commercial", plot: "Plot / land" };

export function CatalogList({ section, initial }: { section: SectionKey; initial: Row[] }) {
  const cfg = SECTIONS[section];
  const [rows, setRows] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const api = `/api/admin/catalog/${cfg.kind}`;

  async function call(method: "PATCH" | "DELETE", body: object, ok: string, apply: (r: Row[]) => Row[]) {
    const res = await fetch(api, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) {
      setRows(apply);
      setMsg({ ok: true, text: ok });
    } else {
      const j = await res.json().catch(() => ({}));
      setMsg({ ok: false, text: j.error ?? "Could not save." });
    }
  }

  const move = (i: number, d: -1 | 1) => {
    const next = [...rows];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    call("PATCH", { order: next.map((r) => r.slug) }, "Order saved.", () => next);
  };

  const btn = "inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-muted hover:border-brand hover:text-fg disabled:opacity-30";
  return (
    <div className="mt-8">
      {msg && (
        <p role="status" className={`mb-4 text-sm ${msg.ok ? "text-emerald-700" : "text-danger"}`}>
          {msg.text}
        </p>
      )}
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
        {rows.map((r, i) => (
          <li key={r.slug} className={`flex flex-wrap items-center gap-4 p-4 ${r.hidden ? "bg-alt/60" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.cover} alt="" className={`h-16 w-24 rounded-md object-cover ${r.hidden ? "opacity-50" : ""}`} />
            <div className="min-w-0 flex-1">
              <Link href={`/admin/${section}/${r.slug}`} className="font-bold text-fg hover:text-accent">
                {r.title}
              </Link>
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[0.72rem] font-bold">
                <span className="rounded-full bg-raised px-2 py-0.5 text-muted">{TYPE[r.type] ?? r.type}</span>
                {r.badge && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-accent">{r.badge}</span>}
                {r.status && <span className="rounded-full bg-sky-50 px-2 py-0.5 capitalize text-sky-800">{r.status}</span>}
                {r.hidden && <span className="rounded-full bg-fg/10 px-2 py-0.5 text-fg">Hidden</span>}
                {r.placeholder && <span className="rounded-full border border-dashed border-brand px-2 py-0.5 text-subtle">Sample — replace</span>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {r.featured !== undefined && (
                <button
                  type="button"
                  title={r.featured ? "Shown on home page — click to remove" : "Show on home page"}
                  aria-pressed={r.featured}
                  onClick={() => call("PATCH", { slug: r.slug, featured: !r.featured }, r.featured ? "Removed from home page." : "Will show on home page.", (rs) => rs.map((x) => (x.slug === r.slug ? { ...x, featured: !r.featured } : x)))}
                  className={btn}
                >
                  <Star className={`h-4 w-4 ${r.featured ? "fill-brand text-brand" : ""}`} />
                </button>
              )}
              <button
                type="button"
                title={r.hidden ? "Hidden — click to show on website" : "Visible — click to hide"}
                aria-pressed={!r.hidden}
                onClick={() => call("PATCH", { slug: r.slug, hidden: !r.hidden }, r.hidden ? "Now visible on the website." : "Hidden from the website.", (rs) => rs.map((x) => (x.slug === r.slug ? { ...x, hidden: !r.hidden } : x)))}
                className={btn}
              >
                {r.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className={btn}>
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" title="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className={btn}>
                <ArrowDown className="h-4 w-4" />
              </button>
              <Link href={`/admin/${section}/${r.slug}`} title="Edit" className={btn}>
                <Pencil className="h-4 w-4" />
              </Link>
              <Link href={`/admin/media#slot-${cfg.mediaPrefix}.${r.slug}`} title="Photos" className={btn}>
                <ImageIcon className="h-4 w-4" />
              </Link>
              <a href={`/en${cfg.publicPath}/${r.slug}`} target="_blank" rel="noopener" title="View on website" className={btn}>
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                title="Delete"
                onClick={() => {
                  if (confirm(`Delete “${r.title}” and its photos? This cannot be undone.`))
                    call("DELETE", { slug: r.slug }, `Deleted “${r.title}”.`, (rs) => rs.filter((x) => x.slug !== r.slug));
                }}
                className={`${btn} hover:border-danger hover:text-danger`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="p-10 text-center text-muted">Nothing here yet — add the first {cfg.one}.</li>}
      </ul>
    </div>
  );
}
