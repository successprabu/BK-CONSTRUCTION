"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import type { Fact, Project, Property } from "@/lib/content";
import { SECTIONS, type SectionKey } from "@/lib/admin-sections";

type Bi = { en: string; ta: string };
type Item = Project | Property;
const emptyBi = (): Bi => ({ en: "", ta: "" });

function slugify(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
}

const input = "w-full rounded-md border border-line bg-white px-3 py-2.5 text-[0.95rem] text-fg focus:border-brand focus:outline-none";
const lbl = "block text-xs font-bold uppercase tracking-[0.12em] text-subtle";

function BiField({ id, label, value, onChange, area, hint, error }: { id: string; label: string; value: Bi; onChange: (v: Bi) => void; area?: boolean; hint?: string; error?: string }) {
  const El = area ? "textarea" : "input";
  return (
    <div>
      <p className={lbl}>{label}</p>
      {hint && <p className="mt-1 text-sm text-subtle">{hint}</p>}
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs text-subtle">English</span>
          <El id={`f-${id}`} value={value.en} rows={area ? 4 : undefined} onChange={(e) => onChange({ ...value, en: e.target.value })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-subtle">தமிழ் (optional — English is shown if empty)</span>
          <El value={value.ta} rows={area ? 4 : undefined} onChange={(e) => onChange({ ...value, ta: e.target.value })} className={input} lang="ta" />
        </label>
      </div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function CatalogForm({ section, item }: { section: SectionKey; item: Item | null }) {
  const cfg = SECTIONS[section];
  const isProject = cfg.kind === "projects";
  const router = useRouter();
  const p = item as Project | null;
  const pr = item as Property | null;

  const [title, setTitle] = useState<Bi>(item?.title ?? emptyBi());
  const [location, setLocation] = useState<Bi>(item?.location ?? { en: "Coimbatore", ta: "கோயம்புத்தூர்" });
  const [summary, setSummary] = useState<Bi>(item?.summary ?? emptyBi());
  const [description, setDescription] = useState<Bi>(p?.description ?? emptyBi());
  const [price, setPrice] = useState<Bi>(pr?.price ?? { en: "Price on request", ta: "விலைக்கு தொடர்பு கொள்ளவும்" });
  const [type, setType] = useState<string>(item?.type ?? "");
  const [purpose, setPurpose] = useState<string>(p?.purpose ?? "");
  const [status, setStatus] = useState<string>(p?.status ?? "");
  const [featured, setFeatured] = useState<boolean>(Boolean(p?.featured));
  const [builtByBK, setBuiltByBK] = useState<boolean>(item ? Boolean(pr?.builtByBK) : true);
  const [hidden, setHidden] = useState<boolean>(Boolean(item?.hidden));
  const [facts, setFacts] = useState<Fact[]>(item?.facts ?? []);
  const [slugEdit, setSlugEdit] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");

  const slug = item?.slug ?? (slugEdit || slugify(title.en));
  const types = useMemo(
    () =>
      isProject
        ? [["apartment", "Apartment"], ["house", "Independent house"], ["villa", "Villa"], ["commercial", "Commercial"]]
        : [["apartment", "Apartment"], ["house", "Independent house"], ["villa", "Villa"], ["plot", "Plot / land"], ["commercial", "Commercial space"]],
    [isProject],
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFail("");
    setErrors({});
    const body = {
      slug,
      title, location, summary, facts, hidden, type,
      ...(isProject ? { description, purpose, status, featured } : { price, builtByBK }),
    };
    const res = await fetch(`/api/admin/catalog/${cfg.kind}`, {
      method: item ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (res.ok) {
      router.push(`/admin/${section}?saved=${encodeURIComponent(title.en)}`);
      router.refresh();
      return;
    }
    const j = (await res.json().catch(() => ({}))) as { errors?: { field: string; message: string }[]; error?: string };
    if (j.errors) {
      setErrors(Object.fromEntries(j.errors.map((x) => [x.field, x.message])));
      document.getElementById(`f-${j.errors[0].field}`)?.focus();
    } else setFail(j.error ?? "Could not save. Please try again.");
  }

  const Err = ({ f }: { f: string }) => (errors[f] ? <p className="mt-1.5 text-sm text-danger">{errors[f]}</p> : null);

  return (
    <form onSubmit={save} className="mt-8 space-y-8" noValidate>
      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">About this {cfg.one}</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="f-type" className={lbl}>Type</label>
            <select id="f-type" value={type} onChange={(e) => setType(e.target.value)} className={`${input} mt-2`}>
              <option value="">Choose…</option>
              {types.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <Err f="type" />
          </div>
          {isProject ? (
            <div>
              <label htmlFor="f-status" className={lbl}>Status</label>
              <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} mt-2`}>
                <option value="">Choose…</option>
                <option value="ongoing">Ongoing (under construction)</option>
                <option value="completed">Completed</option>
              </select>
              <Err f="status" />
            </div>
          ) : (
            <label className="flex items-start gap-3 self-end rounded-md border border-line p-3">
              <input type="checkbox" checked={builtByBK} onChange={(e) => setBuiltByBK(e.target.checked)} className="mt-1 h-4 w-4 accent-[#d6a839]" />
              <span>
                <span className="font-bold">Built by BK</span>
                <span className="block text-sm text-subtle">Shows the “Built by BK” badge. Untick for plots or resale property.</span>
              </span>
            </label>
          )}
        </div>
        {isProject && (
          <fieldset className="mt-6">
            <legend className={lbl}>Who was it built for?</legend>
            <div className="mt-2 grid gap-3 md:grid-cols-2">
              {[
                ["client", "Built for a client", "On the customer's own land, for their own use"],
                ["sale", "Built & sold by BK", "BK's own development, sold to buyers"],
              ].map(([v, l, d]) => (
                <label key={v} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${purpose === v ? "border-brand bg-brand/10" : "border-line"}`}>
                  <input id={v === "client" ? "f-purpose" : undefined} type="radio" name="purpose" checked={purpose === v} onChange={() => setPurpose(v)} className="mt-1 accent-[#d6a839]" />
                  <span>
                    <span className="font-bold">{l}</span>
                    <span className="block text-sm text-subtle">{d}</span>
                  </span>
                </label>
              ))}
            </div>
            <Err f="purpose" />
          </fieldset>
        )}
        <div className="mt-6 flex flex-wrap gap-6">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!hidden} onChange={(e) => setHidden(!e.target.checked)} className="h-4 w-4 accent-[#d6a839]" />
            <span className="font-bold">Show on website</span>
            <span className="text-sm text-subtle">(untick to keep it as a hidden draft)</span>
          </label>
          {isProject && (
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-[#d6a839]" />
              <span className="font-bold">Feature on home page</span>
            </label>
          )}
        </div>
      </section>

      <section className="space-y-6 rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">Text</h2>
        <BiField id="title" label="Title" value={title} onChange={setTitle} hint="e.g. “Green Meadows Villas, Saravanampatti”" error={errors.title} />
        <BiField id="location" label="Location" value={location} onChange={setLocation} hint="Area and city, e.g. “Saravanampatti, Coimbatore”" error={errors.location} />
        <BiField id="summary" label="Short summary" value={summary} onChange={setSummary} area hint="One or two sentences shown on cards and at the top of the page." error={errors.summary} />
        {isProject ? (
          <BiField id="description" label="Full description" value={description} onChange={setDescription} area hint="Scope of work, design, materials, highlights. Optional." error={errors.description} />
        ) : (
          <BiField id="price" label="Price" value={price} onChange={setPrice} hint="e.g. “₹85 lakh onwards” or “Price on request”" error={errors.price} />
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">Key facts</h2>
        <p className="mt-1 text-sm text-subtle">Shown in the facts box, e.g. Built-up area — 2,400 sq.ft · Bedrooms — 3 BHK · Floors — G+1. Up to 12.</p>
        <div className="mt-4 space-y-3">
          {facts.map((f, i) => (
            <div key={i} className="grid gap-2 rounded-md border border-line p-3 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              {(
                [
                  ["label", "en", "Label (English)"],
                  ["value", "en", "Value (English)"],
                  ["label", "ta", "Label (தமிழ்)"],
                  ["value", "ta", "Value (தமிழ்)"],
                ] as const
              ).map(([k, l, ph]) => (
                <input
                  key={k + l}
                  placeholder={ph}
                  aria-label={ph}
                  value={f[k][l]}
                  onChange={(e) => setFacts((fs) => fs.map((x, j) => (j === i ? { ...x, [k]: { ...x[k], [l]: e.target.value } } : x)))}
                  className={input}
                />
              ))}
              <button type="button" aria-label="Remove fact" onClick={() => setFacts((fs) => fs.filter((_, j) => j !== i))} className="inline-flex items-center justify-center rounded-md border border-line px-3 text-danger hover:border-danger">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        {facts.length < 12 && (
          <button
            type="button"
            onClick={() => setFacts((fs) => [...fs, { label: emptyBi(), value: emptyBi() }])}
            className="mt-4 inline-flex items-center gap-2 rounded-md border border-brand px-3 py-2 text-sm font-bold text-fg hover:bg-brand/10"
          >
            <Plus className="h-4 w-4" /> Add a fact
          </button>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-bold">Web address &amp; photos</h2>
        {item ? (
          <p className="mt-2 text-muted">
            Address: <code className="rounded bg-raised px-1.5 py-0.5">/{"en"}{cfg.publicPath}/{item.slug}</code> (fixed so links keep working)
          </p>
        ) : (
          <label className="mt-3 block max-w-xl">
            <span className={lbl}>Web address</span>
            <span className="mt-2 flex items-center rounded-md border border-line bg-raised pl-3 text-sm text-subtle focus-within:border-brand">
              /en{cfg.publicPath}/
              <input id="f-slug" value={slug} onChange={(e) => setSlugEdit(slugify(e.target.value))} className="min-w-0 flex-1 rounded-r-md bg-white px-2 py-2.5 text-fg focus:outline-none" />
            </span>
            <span className="mt-1 block text-sm text-subtle">Made from the English title. It can't be changed after saving.</span>
            <Err f="slug" />
          </label>
        )}
        <p className="mt-4 flex items-center gap-2 text-muted">
          <ImageIcon className="h-4 w-4 text-accent" />
          {item ? (
            <a href={`/admin/media#slot-${cfg.mediaPrefix}.${item.slug}`} className="font-bold text-accent hover:underline">
              Add or change photos for this {cfg.one}
            </a>
          ) : (
            <span>After saving, add photos with the Photos button in the list (or in Website images).</span>
          )}
        </p>
      </section>

      {fail && <p role="alert" className="text-danger">{fail}</p>}
      {Object.keys(errors).length > 0 && <p role="alert" className="text-danger">Please fix the highlighted fields.</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="rounded-md bg-brand px-6 py-3 font-bold text-white disabled:opacity-60">
          {busy ? "Saving…" : item ? "Save changes" : `Add ${cfg.one}`}
        </button>
        <button type="button" onClick={() => router.push(`/admin/${section}`)} className="rounded-md border border-line px-6 py-3 font-bold text-fg">
          Cancel
        </button>
      </div>
    </form>
  );
}
