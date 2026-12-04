import { requireAdmin } from "@/lib/auth";
import { countByStatus, dataDir, listEnquiries, storageAtRisk } from "@/lib/enquiries/store";
import { AdminBar } from "@/components/admin/AdminBar";
import { EnquiryTable } from "@/components/admin/EnquiryTable";

export default async function AdminDashboard() {
  const session = await requireAdmin();
  const enquiries = await listEnquiries();
  const c = countByStatus(enquiries);
  const tiles = [
    { label: "Total enquiries", value: c.total, accent: "text-ivory" },
    { label: "New", value: c.new, accent: "text-gold" },
    { label: "Contacted", value: c.contacted, accent: "text-sky-200" },
    { label: "In progress", value: c["in-progress"], accent: "text-violet-200" },
    { label: "Closed", value: c.closed, accent: "text-stone/70" },
  ];
  return (
    <>
      <AdminBar user={session.u} />
      <main className="container-bk py-10">
        {storageAtRisk() && (
          <p role="alert" className="mb-8 rounded-sm border border-[#f0a37a]/60 bg-[#f0a37a]/10 p-4 text-sm text-[#f6c9b1]">
            Enquiries are being saved inside the app folder ({dataDir()}), which is replaced on every deployment.
            Set ENQUIRY_DATA_DIR to a folder outside it — see docs/DEPLOYMENT.md.
          </p>
        )}
        <h1 className="display-md">Customer enquiries</h1>
        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-sm border hairline bg-ivory/10 md:grid-cols-5">
          {tiles.map((t) => (
            <div key={t.label} className="bg-black p-6">
              <dt className="text-xs uppercase tracking-[0.18em] text-stone/60">{t.label}</dt>
              <dd className={`mt-2 font-display text-4xl ${t.accent}`}>{t.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10">
          <EnquiryTable enquiries={enquiries} />
        </div>
      </main>
    </>
  );
}
