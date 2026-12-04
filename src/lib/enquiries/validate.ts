import { INTENTS, PROJECT_TYPES, type EnquiryInput, type Intent, type ProjectType } from "./types";

export type FieldError = "name" | "mobile" | "email" | "intent" | "projectType" | "location" | "requirements";
export type ValidationResult =
  | { ok: true; data: EnquiryInput }
  | { ok: false; errors: FieldError[]; spam?: boolean };

const clean = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+\n/g, "\n").trim().slice(0, max)
    : "";

/** Accepts +91 / 91 / 0 prefixes, spaces and dashes; returns a 10-digit Indian mobile number or null. */
export function normaliseMobile(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 2500; // humans take longer than this to fill the form
const MAX_FORM_AGE_MS = 1000 * 60 * 60 * 24;

export function validateEnquiry(body: Record<string, unknown>, now = Date.now()): ValidationResult {
  // --- spam checks (silently rejected by the API) ---
  const honeypot = clean(body.website, 200);
  const startedAt = Number(body.startedAt);
  const tooFast = !Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS || now - startedAt > MAX_FORM_AGE_MS;
  const requirementsRaw = clean(body.requirements, 2000);
  const links = (requirementsRaw.match(/https?:\/\/|www\./gi) || []).length;
  if (honeypot || tooFast || links > 2) return { ok: false, errors: [], spam: true };

  const errors: FieldError[] = [];
  const name = clean(body.name, 80);
  if (name.length < 2) errors.push("name");

  const mobile = normaliseMobile(clean(body.mobile, 20));
  if (!mobile) errors.push("mobile");

  const email = clean(body.email, 120).toLowerCase();
  if (email && !EMAIL_RE.test(email)) errors.push("email");

  const intent = (clean(body.intent, 20) || "other") as Intent;
  if (!INTENTS.includes(intent)) errors.push("intent");

  const projectType = clean(body.projectType, 30) as ProjectType;
  if (!(PROJECT_TYPES as readonly string[]).includes(projectType)) errors.push("projectType");

  const location = clean(body.location, 120);
  if (location.length < 2) errors.push("location");

  if (requirementsRaw.length < 10) errors.push("requirements");

  if (errors.length) return { ok: false, errors };

  const reference = clean(body.reference, 120);
  return {
    ok: true,
    data: {
      name,
      mobile: mobile!,
      email: email || undefined,
      projectType,
      intent,
      location,
      budget: clean(body.budget, 60) || undefined,
      area: clean(body.area, 40) || undefined,
      requirements: requirementsRaw,
      reference: /^(project|property|service):[a-z0-9-]+$/.test(reference) ? reference : undefined,
      locale: body.locale === "ta" ? "ta" : "en",
    },
  };
}
