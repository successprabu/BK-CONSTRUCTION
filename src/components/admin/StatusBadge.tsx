import { STATUS_LABELS, type EnquiryStatus } from "@/lib/enquiries/types";

const styles: Record<EnquiryStatus, string> = {
  new: "border-gold bg-gold/15 text-gold-light",
  contacted: "border-sky-400/50 bg-sky-400/10 text-sky-200",
  "in-progress": "border-violet-400/50 bg-violet-400/10 text-violet-200",
  closed: "border-ivory/20 bg-ivory/5 text-stone/70",
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs tracking-wide ${styles[status]}`}>{STATUS_LABELS[status]}</span>;
}
