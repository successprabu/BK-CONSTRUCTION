import chatJson from "@content/chat.json";
import type { LocalizedText } from "./i18n";

/** Shapes of content/chat.json — the single knowledge file behind the website chat. */
export type ChatAction =
  | { type: "link"; href: string; label: LocalizedText }
  | { type: "call"; phone: "phone1" | "phone2"; label: LocalizedText }
  | { type: "whatsapp"; label: LocalizedText }
  | { type: "callback"; label: LocalizedText };

export type ChatFaq = {
  id: string;
  question: LocalizedText;
  keywords: string[];
  answer: LocalizedText;
  actions: ChatAction[];
  openCallback?: boolean;
  /** pre-fills the call-back request */
  enquiry?: { type: string; intent: "build" | "buy" | "other" };
  /** >1 makes this FAQ win over topic words, e.g. cost questions that mention "house" */
  weight?: number;
};

export type ChatData = {
  company: {
    name: LocalizedText;
    phone1: string;
    phone2: string;
    whatsapp: string;
    city: LocalizedText;
    address: LocalizedText;
    email: string;
    hours: LocalizedText;
  };
  bot: Record<
    | "title" | "subtitle" | "launcher" | "greeting" | "quickTitle" | "placeholder" | "send" | "fallback" | "restart" | "close"
    | "callbackTitle" | "callbackName" | "callbackMobile" | "callbackLocation" | "callbackSubmit" | "callbackThanks"
    | "callbackError" | "callbackFailed",
    LocalizedText
  >;
  quickReplies: string[];
  faqs: ChatFaq[];
};

export const chatData = chatJson as unknown as ChatData;

type Lang = "en" | "ta";

/** Replace {name}, {phone1}, {phone2}, {city}, {address}, {email}, {hours} and any extra values. */
export function fillTemplate(text: string, lang: Lang, extra: Record<string, string> = {}, data: ChatData = chatData): string {
  const c = data.company;
  const values: Record<string, string> = {
    name: c.name[lang] || c.name.en,
    phone1: c.phone1,
    phone2: c.phone2,
    city: c.city[lang] || c.city.en,
    address: c.address[lang] || c.address.en,
    email: c.email,
    hours: c.hours[lang] || c.hours.en,
    ...extra,
  };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? values[k] : m));
}

const LATIN = /^[a-z0-9+&' -]+$/;
const SMALL_TALK = new Set(["greeting", "thanks"]);

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}+&' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Score how well a message matches one keyword. 0 = no match. */
function keywordScore(msg: string, tokens: string[], keyword: string): number {
  const k = normalise(keyword);
  if (!k) return 0;
  const words = k.split(" ").length;
  if (LATIN.test(k)) {
    if (words > 1) return msg.includes(k) ? 2 + words : 0;
    if (k.length <= 3) return tokens.includes(k) ? 1 : 0; // "hi", "g+1": whole word only
    // whole word, or simple plural / suffix ("plots", "renovations", "villas")
    return tokens.some((t) => t === k || (t.startsWith(k) && t.length - k.length <= 3)) ? 1.5 : 0;
  }
  // Tamil (and other scripts): substring, then a softer stem match for inflected forms (வீடு → வீட்டை)
  if (msg.includes(k)) return 2 + words;
  const chars = [...k];
  for (let cut = 1; chars.length - cut >= 4; cut++) {
    if (msg.includes(chars.slice(0, -cut).join(""))) return cut <= 2 ? 1.5 : 1;
  }
  return 0;
}

/** Best FAQ for a typed message, or null when nothing matches well enough. */
export function findAnswer(message: string, data: ChatData = chatData): ChatFaq | null {
  const msg = normalise(message);
  if (!msg) return null;
  const tokens = msg.split(" ");
  let best: { faq: ChatFaq; score: number } | null = null;
  for (const faq of data.faqs) {
    let score = 0;
    for (const lang of ["en", "ta"] as const) if (normalise(faq.question[lang]) === msg) score += 10;
    for (const kw of faq.keywords) score += keywordScore(msg, tokens, kw);
    score *= faq.weight ?? 1;
    if (SMALL_TALK.has(faq.id)) score *= 0.4; // a real question beats "hi" / "thanks"
    if (score > 0 && (!best || score > best.score)) best = { faq, score };
  }
  return best && best.score >= 0.4 ? best.faq : null;
}
