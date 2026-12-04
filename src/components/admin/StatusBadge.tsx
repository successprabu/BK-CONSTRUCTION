import { STATUS_LABELS, type EnquiryStatus } from "@/lib/enquiries/types";

const styles: Record<EnquiryStatus, string> = {
  new: "border-brand bg-brand/15 text-accent",
  contacted: "border-sky-600/40 bg-sky-50 text-sky-800",
  "in-progress": "border-violet-600/40 bg-violet-50 text-violet-800",
  closed: "border-line bg-alt text-subtle",
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs tracking-wide ${styles[status]}`}>{STATUS_LABELS[status]}</span>;
}
