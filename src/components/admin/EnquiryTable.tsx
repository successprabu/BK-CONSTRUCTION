"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Phone, Search } from "lucide-react";
import { STATUSES, STATUS_LABELS, type Enquiry } from "@/lib/enquiries/types";
import { StatusBadge } from "./StatusBadge";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

const TYPE_LABELS: Record<string, string> = {
  residential: "Residential",
  commercial: "Commercial",
  "building-works": "Building works",
  "real-estate": "Real estate",
  other: "Other",
};

export function EnquiryTable({ enquiries }: { enquiries: Enquiry[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return enquiries.filter(
      (e) =>
        (status === "all" || e.status === status) &&
        (type === "all" || e.projectType === type) &&
        (!needle || [e.id, e.name, e.mobile, e.email, e.location, e.requirements].some((v) => v?.toLowerCase().includes(needle))),
    );
  }, [enquiries, q, status, type]);

  const select = "rounded-full border border-ivory/20 bg-charcoal px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none";

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search enquiries</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone/50" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, mobile, ID, location…"
            className="w-full rounded-full border border-ivory/20 bg-charcoal py-2.5 pl-11 pr-4 text-sm text-ivory placeholder:text-stone/50 focus:border-gold focus:outline-none"
          />
        </label>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={select}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select aria-label="Filter by project type" value={type} onChange={(e) => setType(e.target.value)} className={select}>
          <option value="all">All project types</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <p className="mt-4 text-sm text-stone/60">{rows.length} of {enquiries.length} enquiries</p>

      <div className="mt-4 overflow-x-auto rounded-sm border hairline">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-charcoal text-xs uppercase tracking-[0.14em] text-stone/60">
            <tr>
              <th className="px-4 py-3 font-medium">Enquiry</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Submitted</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"><span className="sr-only">Contact</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory/10">
            {rows.map((e) => (
              <tr key={e.id} className="transition-colors hover:bg-ivory/[0.03]">
                <td className="px-4 py-4">
                  <Link href={`/admin/enquiries/${e.id}`} className="font-mono text-gold hover:underline">{e.id}</Link>
                </td>
                <td className="px-4 py-4">
                  <div className="text-ivory">{e.name}</div>
                  <div className="text-stone/60">{e.mobile}</div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-ivory">{TYPE_LABELS[e.projectType] ?? e.projectType}</div>
                  <div className="text-stone/60">{e.location}</div>
                </td>
                <td className="px-4 py-4 text-stone/80">
                  {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                </td>
                <td className="px-4 py-4"><StatusBadge status={e.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex justify-end gap-2">
                    <a href={`tel:+91${e.mobile}`} aria-label={`Call ${e.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 hover:border-gold hover:text-gold">
                      <Phone className="h-4 w-4" />
                    </a>
                    <a href={`https://wa.me/91${e.mobile}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${e.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 hover:border-[#25D366] hover:text-[#25D366]">
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-stone/60">No enquiries match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
