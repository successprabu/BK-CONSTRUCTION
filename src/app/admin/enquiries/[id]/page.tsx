import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getEnquiry } from "@/lib/enquiries/store";
import { INTENT_LABELS, PROJECT_TYPE_LABELS } from "@/lib/enquiries/types";
import { AdminBar } from "@/components/admin/AdminBar";
import { EnquiryActions } from "@/components/admin/EnquiryActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function EnquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  const { id } = await params;
  const e = await getEnquiry(id);
  if (!e) notFound();

  const rows: [string, string | undefined][] = [
    ["Mobile", e.mobile],
    ["Email", e.email],
    ["Wants to", e.intent ? INTENT_LABELS[e.intent] : undefined],
    ["Property type", PROJECT_TYPE_LABELS[e.projectType] ?? e.projectType],
    ["Project location", e.location],
    ["Estimated budget", e.budget],
    ["Construction area", e.area],
    ["Reference", e.reference],
    ["Language", e.locale === "ta" ? "Tamil" : "English"],
    ["Submitted", fmt(e.createdAt)],
    ["Last updated", fmt(e.updatedAt)],
  ];
  const wa = `https://wa.me/91${e.mobile}?text=${encodeURIComponent(`Hello ${e.name}, this is BK Construction and Real Estate regarding your enquiry ${e.id}.`)}`;

  return (
    <>
      <AdminBar user={session.u} />
      <main className="container-bk py-10">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-fg/70 hover:text-accent">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All enquiries
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <h1 className="display-md">{e.name}</h1>
          <StatusBadge status={e.status} />
          <span className="font-mono text-sm text-accent">{e.id}</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`tel:+91${e.mobile}`} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call +91 {e.mobile}
          </a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-medium text-white">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
          {e.email && (
            <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.id}`)}`} className="inline-flex items-center gap-2 rounded-full border border-fg/20 px-5 py-2.5 text-sm">
              <Mail className="h-4 w-4" aria-hidden="true" /> Email
            </a>
          )}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-sm border hairline p-6 md:p-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted/60">Requirements</h2>
            <p className="mt-3 whitespace-pre-wrap text-lg leading-relaxed text-fg">{e.requirements}</p>
            <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-[0.18em] text-muted/60">{k}</dt>
                  <dd className="mt-1 text-fg">{v || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="space-y-10">
            <div className="rounded-sm border hairline p-6 md:p-8">
              <EnquiryActions id={e.id} status={e.status} />
            </div>
            <div>
              <h2 className="text-xs uppercase tracking-[0.2em] text-muted/60">Remarks</h2>
              {e.remarks.length === 0 ? (
                <p className="mt-3 text-muted/60">No remarks yet.</p>
              ) : (
                <ol className="mt-4 space-y-4 border-l hairline pl-5">
                  {[...e.remarks].reverse().map((r) => (
                    <li key={r.at}>
                      <p className="text-xs text-muted/60">{fmt(r.at)}</p>
                      <p className="mt-1 whitespace-pre-wrap text-fg/90">{r.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
