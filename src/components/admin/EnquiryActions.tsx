"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STATUSES, STATUS_LABELS, type EnquiryStatus } from "@/lib/enquiries/types";
import PointButton from "../ui/PointButton";

export function EnquiryActions({ id, status }: { id: string; status: EnquiryStatus }) {
  const router = useRouter();
  const [value, setValue] = useState<EnquiryStatus>(status);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save(change: { status?: EnquiryStatus; remark?: string }) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      });
      if (res.status === 401) return router.replace("/admin/login");
      if (!res.ok) throw new Error();
      setMsg("Saved.");
      if (change.remark) setRemark("");
      router.refresh();
    } catch {
      setMsg("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor="status" className="block text-xs uppercase tracking-[0.2em] text-stone/60">Status</label>
        <div className="mt-3 flex flex-wrap gap-3">
          <select
            id="status"
            value={value}
            onChange={(e) => setValue(e.target.value as EnquiryStatus)}
            className="rounded-full border border-ivory/20 bg-charcoal px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          >
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <button
            type="button"
            disabled={busy || value === status}
            onClick={() => save({ status: value })}
            className="rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-black disabled:opacity-40"
          >
            Update status
          </button>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (remark.trim()) save({ remark });
        }}
      >
        <label htmlFor="remark" className="block text-xs uppercase tracking-[0.2em] text-stone/60">Internal remark</label>
        <textarea id="remark" rows={3} value={remark} onChange={(e) => setRemark(e.target.value)} maxLength={1000} className="field mt-2 resize-y" placeholder="e.g. Called, site visit on Monday" />
        <div className="mt-4">
          <PointButton type="submit" variant="outline" disabled={busy || !remark.trim()}>Add remark</PointButton>
        </div>
      </form>
      {msg && <p role="status" className="text-sm text-stone/80">{msg}</p>}
    </div>
  );
}
