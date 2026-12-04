"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import PointButton from "../ui/PointButton";
import type { Dictionary } from "@/lib/i18n";

type FormText = Dictionary["form"];
type Field = "name" | "mobile" | "email" | "intent" | "projectType" | "location" | "requirements";
const PROJECT_TYPES = ["apartment", "house", "villa", "commercial", "building-works", "plot", "other"] as const;
const INTENTS = ["build", "buy", "other"] as const;

function checkClient(fd: FormData): Field[] {
  const errs: Field[] = [];
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  if (v("name").length < 2) errs.push("name");
  let m = v("mobile").replace(/[^\d+]/g, "");
  if (m.startsWith("+91")) m = m.slice(3);
  else if (m.startsWith("91") && m.length === 12) m = m.slice(2);
  else if (m.startsWith("0") && m.length === 11) m = m.slice(1);
  if (!/^[6-9]\d{9}$/.test(m)) errs.push("mobile");
  if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) errs.push("email");
  if (!(INTENTS as readonly string[]).includes(v("intent"))) errs.push("intent");
  if (!(PROJECT_TYPES as readonly string[]).includes(v("projectType"))) errs.push("projectType");
  if (v("location").length < 2) errs.push("location");
  if (v("requirements").length < 10) errs.push("requirements");
  return errs;
}

export function EnquiryForm({
  t,
  optionalLabel,
  locale,
  reference,
  defaultProjectType = "",
  defaultIntent = "",
  idPrefix = "enq",
}: {
  t: FormText;
  optionalLabel: string;
  locale: "en" | "ta";
  reference?: string;
  defaultProjectType?: string;
  defaultIntent?: string;
  idPrefix?: string;
}) {
  const reduce = useReducedMotion();
  const startedAt = useRef(0);
  const [errors, setErrors] = useState<Field[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error" | "rate">("idle");
  const [enquiryId, setEnquiryId] = useState("");

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const errs = checkClient(fd);
    setErrors(errs);
    if (errs.length) {
      form.querySelector<HTMLElement>(`[name="${errs[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fd), startedAt: startedAt.current, locale, reference }),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string; errors?: Field[] };
      if (res.status === 429) return setStatus("rate");
      if (res.status === 422 && json.errors) {
        setErrors(json.errors);
        return setStatus("idle");
      }
      if (!res.ok || !json.id) return setStatus("error");
      setEnquiryId(json.id);
      setStatus("done");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const id = (f: string) => `${idPrefix}-${f}`;
  const err = (f: Field) =>
    errors.includes(f) ? (
      <p id={id(`${f}-error`)} className="mt-2 text-sm text-danger" role="alert">
        {t.errors[f]}
      </p>
    ) : null;
  const aria = (f: Field) => ({ "aria-invalid": errors.includes(f) || undefined, "aria-describedby": errors.includes(f) ? id(`${f}-error`) : undefined });
  const label = "block text-xs uppercase tracking-[0.2em] text-muted/70";

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "done" ? (
          <motion.div
            key="done"
            role="status"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-sm border border-brand/40 bg-brand/5 p-8 md:p-10"
          >
            <CheckCircle2 className="h-10 w-10 text-accent" aria-hidden="true" />
            <h3 className="display-md mt-5">{t.successTitle}</h3>
            <p className="mt-3 text-muted/80">
              {t.successBody.split("{id}")[0]}
              <strong className="font-semibold tracking-wide text-accent">{enquiryId}</strong>
              {t.successBody.split("{id}")[1]}
            </p>
            <button type="button" onClick={() => { setStatus("idle"); startedAt.current = Date.now(); }} className="link-underline mt-8 text-accent">
              {t.another}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" noValidate onSubmit={onSubmit} exit={{ opacity: 0 }} className="grid gap-x-8 gap-y-7 md:grid-cols-2">
            {/* honeypot: hidden from people, filled by bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id("website")}>Website</label>
              <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <fieldset className="md:col-span-2" aria-describedby={errors.includes("intent") ? id("intent-error") : undefined}>
              <legend className={label}>{t.intent}</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {INTENTS.map((k) => (
                  <label
                    key={k}
                    className="group relative flex cursor-pointer items-center gap-3 rounded-md border border-line bg-white px-4 py-3 text-[0.92rem] text-fg transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand"
                  >
                    <input type="radio" name="intent" value={k} defaultChecked={defaultIntent === k} className="peer sr-only" />
                    <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-fg/30 peer-checked:border-brand">
                      <span className="h-2 w-2 rounded-full bg-brand opacity-0 group-has-[:checked]:opacity-100" />
                    </span>
                    {t.intents[k]}
                  </label>
                ))}
              </div>
              {err("intent")}
            </fieldset>

            <div>
              <label htmlFor={id("name")} className={label}>{t.name}</label>
              <input id={id("name")} name="name" className="field" autoComplete="name" maxLength={80} required {...aria("name")} />
              {err("name")}
            </div>
            <div>
              <label htmlFor={id("mobile")} className={label}>{t.mobile}</label>
              <input id={id("mobile")} name="mobile" type="tel" inputMode="tel" className="field" autoComplete="tel" maxLength={20} required {...aria("mobile")} />
              {err("mobile")}
            </div>
            <div>
              <label htmlFor={id("email")} className={label}>
                {t.email} <span className="normal-case tracking-normal text-subtle">({optionalLabel})</span>
              </label>
              <input id={id("email")} name="email" type="email" className="field" autoComplete="email" maxLength={120} {...aria("email")} />
              {err("email")}
            </div>
            <div>
              <label htmlFor={id("projectType")} className={label}>{t.projectType}</label>
              <select id={id("projectType")} name="projectType" className="field" defaultValue={defaultProjectType} required {...aria("projectType")}>
                <option value="" disabled>{t.choose}</option>
                {PROJECT_TYPES.map((p) => (
                  <option key={p} value={p}>{t.projectTypes[p]}</option>
                ))}
              </select>
              {err("projectType")}
            </div>
            <div>
              <label htmlFor={id("location")} className={label}>{t.location}</label>
              <input id={id("location")} name="location" className="field" maxLength={120} required {...aria("location")} />
              {err("location")}
            </div>
            <div>
              <label htmlFor={id("area")} className={label}>
                {t.area} <span className="normal-case tracking-normal text-subtle">({optionalLabel})</span>
              </label>
              <input id={id("area")} name="area" inputMode="numeric" className="field" maxLength={40} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor={id("budget")} className={label}>
                {t.budget} <span className="normal-case tracking-normal text-subtle">({optionalLabel})</span>
              </label>
              <input id={id("budget")} name="budget" className="field" maxLength={60} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor={id("requirements")} className={label}>{t.requirements}</label>
              <textarea id={id("requirements")} name="requirements" rows={4} className="field resize-y" maxLength={2000} required {...aria("requirements")} />
              {err("requirements")}
            </div>

            <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-subtle">{t.consent}</p>
              <PointButton type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
                {status === "sending" ? t.sending : t.submit}
              </PointButton>
            </div>
            {(status === "error" || status === "rate") && (
              <p role="alert" className="text-danger md:col-span-2">
                {status === "rate" ? t.errors.rate : t.errors.generic}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
