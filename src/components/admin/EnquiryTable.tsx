"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Phone, Search } from "lucide-react";
import { INTENTS, INTENT_LABELS, PROJECT_TYPES, PROJECT_TYPE_LABELS, STATUSES, STATUS_LABELS, type Enquiry } from "@/lib/enquiries/types";
import { StatusBadge } from "./StatusBadge";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

const TYPE_LABELS: Record<string, string> = PROJECT_TYPE_LABELS;

export function EnquiryTable({ enquiries }: { enquiries: Enquiry[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [intent, setIntent] = useState("all");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return enquiries.filter(
      (e) =>
        (status === "all" || e.status === status) &&
        (type === "all" || e.projectType === type) &&
        (intent === "all" || (e.intent ?? "other") === intent) &&
        (!needle || [e.id, e.name, e.mobile, e.email, e.location, e.requirements].some((v) => v?.toLowerCase().includes(needle))),
    );
  }, [enquiries, q, status, type, intent]);

  const select = "rounded-full border border-fg/20 bg-raised px-4 py-2.5 text-sm text-fg focus:border-brand focus:outline-none";

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search enquiries</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/50" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, mobile, ID, location…"
            className="w-full rounded-full border border-fg/20 bg-raised py-2.5 pl-11 pr-4 text-sm text-fg placeholder:text-muted/50 focus:border-brand focus:outline-none"
          />
        </label>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={select}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select aria-label="Filter by what the customer wants" value={intent} onChange={(e) => setIntent(e.target.value)} className={select}>
          <option value="all">Build or buy</option>
          {INTENTS.map((k) => <option key={k} value={k}>{INTENT_LABELS[k]}</option>)}
        </select>
        <select aria-label="Filter by property type" value={type} onChange={(e) => setType(e.target.value)} className={select}>
          <option value="all">All property types</option>
          {PROJECT_TYPES.map((k) => <option key={k} value={k}>{PROJECT_TYPE_LABELS[k]}</option>)}
        </select>
      </div>

      <p className="mt-4 text-sm text-muted/60">{rows.length} of {enquiries.length} enquiries</p>

      <div className="mt-4 overflow-x-auto rounded-sm border hairline">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-raised text-xs uppercase tracking-[0.14em] text-muted/60">
            <tr>
              <th className="px-4 py-3 font-medium">Enquiry</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Submitted</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"><span className="sr-only">Contact</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-fg/10">
            {rows.map((e) => (
              <tr key={e.id} className="transition-colors hover:bg-fg/[0.03]">
                <td className="px-4 py-4">
                  <Link href={`/admin/enquiries/${e.id}`} className="font-mono text-accent hover:underline">{e.id}</Link>
                </td>
                <td className="px-4 py-4">
                  <div className="text-fg">{e.name}</div>
                  <div className="text-muted/60">{e.mobile}</div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-fg">
                    {TYPE_LABELS[e.projectType] ?? e.projectType}
                    {e.intent && e.intent !== "other" && (
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${e.intent === "buy" ? "bg-brand/15 text-accent" : "bg-sky-50 text-sky-800"}`}>
                        {INTENT_LABELS[e.intent]}
                      </span>
                    )}
                  </div>
                  <div className="text-muted/60">{e.location}</div>
                </td>
                <td className="px-4 py-4 text-muted/80">
                  {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                </td>
                <td className="px-4 py-4"><StatusBadge status={e.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex justify-end gap-2">
                    <a href={`tel:+91${e.mobile}`} aria-label={`Call ${e.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 hover:border-brand hover:text-accent">
                      <Phone className="h-4 w-4" />
                    </a>
                    <a href={`https://wa.me/91${e.mobile}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${e.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 hover:border-[#25D366] hover:text-[#25D366]">
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-muted/60">No enquiries match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
