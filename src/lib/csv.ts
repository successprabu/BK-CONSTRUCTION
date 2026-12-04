import type { Enquiry } from "./enquiries/types";
import { INTENT_LABELS, PROJECT_TYPE_LABELS, STATUS_LABELS } from "./enquiries/types";

const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  // neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export function enquiriesToCsv(rows: Enquiry[]): string {
  const header = [
    "Enquiry ID", "Submitted", "Status", "Name", "Mobile", "Email", "Wants to", "Property Type",
    "Location", "Budget", "Area", "Requirements", "Reference", "Language", "Remarks", "Last Updated",
  ];
  const lines = rows.map((e) =>
    [
      e.id, e.createdAt, STATUS_LABELS[e.status], e.name, e.mobile, e.email, e.intent ? INTENT_LABELS[e.intent] : "", PROJECT_TYPE_LABELS[e.projectType] ?? e.projectType,
      e.location, e.budget, e.area, e.requirements, e.reference, e.locale,
      e.remarks.map((r) => `[${r.at}] ${r.text}`).join(" | "), e.updatedAt,
    ].map(cell).join(","),
  );
  // BOM so Excel opens UTF-8 (Tamil names) correctly
  return "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
}
