import { requireAdmin } from "@/lib/auth";
import { countByStatus, dataDir, listEnquiries, storageAtRisk } from "@/lib/enquiries/store";
import { AdminBar } from "@/components/admin/AdminBar";
import { EnquiryTable } from "@/components/admin/EnquiryTable";

export default async function AdminDashboard() {
  const session = await requireAdmin();
  const enquiries = await listEnquiries();
  const c = countByStatus(enquiries);
  const tiles = [
    { label: "Total enquiries", value: c.total, accent: "text-fg" },
    { label: "New", value: c.new, accent: "text-accent" },
    { label: "Contacted", value: c.contacted, accent: "text-sky-700" },
    { label: "In progress", value: c["in-progress"], accent: "text-violet-700" },
    { label: "Closed", value: c.closed, accent: "text-subtle" },
  ];
  return (
    <>
      <AdminBar user={session.u} />
      <main className="container-bk py-10">
        {storageAtRisk() && (
          <p role="alert" className="mb-8 rounded-sm border border-danger/60 bg-danger/10 p-4 text-sm text-danger">
            Enquiries are being saved inside the app folder ({dataDir()}), which is replaced on every deployment.
            Set ENQUIRY_DATA_DIR to a folder outside it — see docs/DEPLOYMENT.md.
          </p>
        )}
        <h1 className="display-md">Customer enquiries</h1>
        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-sm border hairline bg-fg/10 md:grid-cols-5">
          {tiles.map((t) => (
            <div key={t.label} className="bg-page p-6">
              <dt className="text-xs uppercase tracking-[0.18em] text-muted/60">{t.label}</dt>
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
