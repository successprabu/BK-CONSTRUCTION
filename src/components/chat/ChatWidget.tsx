"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MessageCircle, Phone, RotateCcw, Send, X } from "lucide-react";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import mark from "../../../public/brand/mark-on-dark.png";
import { chatData, fillTemplate, findAnswer, type ChatAction, type ChatFaq } from "@/lib/chat";

type Lang = "en" | "ta";
type Msg = {
  id: number;
  from: "bot" | "user";
  text: string;
  actions?: ChatAction[];
  form?: "open" | "sent";
};

const STORE_KEY = "bk-chat-v1";
const PROPERTY_TYPES = new Set(["apartment", "house", "villa", "commercial", "building-works", "plot", "other"]);

function validMobile(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export function ChatWidget({ locale }: { locale: Lang }) {
  const reduce = useReducedMotion();
  const bot = chatData.bot;
  const t = useCallback((x: { en: string; ta: string }) => x[locale] || x.en, [locale]);
  const fill = useCallback((s: string, extra?: Record<string, string>) => fillTemplate(s, locale, extra), [locale]);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState<{ type: string; intent: string }>({ type: "other", intent: "other" });
  const [lastQuestion, setLastQuestion] = useState("");
  const openedAt = useRef(0);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const greeting = useCallback((): Msg => ({ id: 0, from: "bot", text: t(bot.greeting) }), [bot.greeting, t]);

  // restore this visit's conversation
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "null") as { messages: Msg[]; locale: Lang } | null;
      if (saved?.messages?.length && saved.locale === locale) {
        setMessages(saved.messages);
        nextId.current = Math.max(...saved.messages.map((m) => m.id)) + 1;
        return;
      }
    } catch {
      /* storage unavailable */
    }
    setMessages([greeting()]);
  }, [locale, greeting]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages, locale }));
    } catch {
      /* ignore */
    }
  }, [messages, locale]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing, reduce]);

  useEffect(() => {
    if (!open) return;
    openedAt.current = openedAt.current || Date.now();
    const id = setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const push = (m: Omit<Msg, "id">) => setMessages((prev) => [...prev, { ...m, id: nextId.current++ }]);

  const reply = (faq: ChatFaq | null) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      if (!faq) {
        push({
          from: "bot",
          text: fill(t(bot.fallback)),
          actions: [
            { type: "call", phone: "phone1", label: { en: "Call", ta: "அழைக்க" } },
            { type: "whatsapp", label: { en: "WhatsApp", ta: "வாட்ஸ்அப்" } },
            { type: "callback", label: { en: "Call me back", ta: "என்னை அழையுங்கள்" } },
          ],
        });
        return;
      }
      if (faq.enquiry) setTopic(faq.enquiry);
      push({ from: "bot", text: fill(t(faq.answer)), actions: faq.openCallback ? [] : faq.actions });
      if (faq.openCallback) push({ from: "bot", text: t(bot.callbackTitle), form: "open" });
    }, reduce ? 0 : 550);
  };

  const ask = (text: string, faq?: ChatFaq) => {
    const q = text.trim();
    if (!q || typing) return;
    push({ from: "user", text: q });
    setLastQuestion(q);
    reply(faq ?? findAnswer(q));
  };

  const openCallback = () => {
    if (messages.some((m) => m.form === "open")) return;
    push({ from: "bot", text: t(bot.callbackTitle), form: "open" });
  };

  const restart = () => {
    setMessages([greeting()]);
    nextId.current = 1;
    setTopic({ type: "other", intent: "other" });
    setLastQuestion("");
  };

  const quick = chatData.quickReplies
    .map((id) => chatData.faqs.find((f) => f.id === id))
    .filter((f): f is ChatFaq => Boolean(f));

  const waHref = `https://wa.me/${chatData.company.whatsapp}?text=${encodeURIComponent(
    `${t(chatData.company.name)} — ${lastQuestion || t(bot.launcher)}`,
  )}`;

  const actionClass =
    "inline-flex items-center gap-1.5 rounded-md border border-brand/70 bg-white px-3 py-1.5 text-[0.82rem] font-bold text-fg transition-colors hover:bg-brand hover:text-white";

  const renderAction = (a: ChatAction, key: number) => {
    const label = t(a.label);
    switch (a.type) {
      case "link":
        return (
          <Link key={key} href={`/${locale}${a.href === "/" ? "" : a.href}`} className={actionClass}>
            {label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        );
      case "call": {
        const num = chatData.company[a.phone];
        return (
          <a key={key} href={`tel:${num.replace(/[^\d+]/g, "")}`} className={actionClass}>
            <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {label}
          </a>
        );
      }
      case "whatsapp":
        return (
          <a key={key} href={waHref} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <WhatsAppIcon className="h-3.5 w-3.5" /> {label}
          </a>
        );
      case "callback":
        return (
          <button key={key} type="button" onClick={openCallback} className={actionClass}>
            {label}
          </button>
        );
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t(bot.title)}
            className="chat-panel fixed inset-x-0 bottom-0 z-[70] flex h-[86svh] flex-col overflow-hidden rounded-t-2xl border border-line bg-white shadow-[0_30px_80px_-20px_rgb(11_36_71/.45)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100svh-8rem))] sm:w-[400px] sm:rounded-2xl"
            style={{ transformOrigin: "bottom right" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* header */}
            <div className="theme-dark flex items-center gap-3 bg-[#0b2447] px-4 py-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                <Image src={mark} alt="" className="h-7 w-auto" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold leading-tight text-white">{t(bot.title)}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full bg-[#25D366]" aria-hidden="true" /> {t(bot.subtitle)}
                </p>
              </div>
              <button type="button" onClick={restart} aria-label={t(bot.restart)} title={t(bot.restart)} className="flex h-9 w-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white">
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label={t(bot.close)}
                className="flex h-9 w-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* messages */}
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-alt px-4 py-4" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className={`max-w-[88%] ${m.from === "user" ? "" : "space-y-2"}`}>
                    <p
                      className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.92rem] leading-relaxed ${
                        m.from === "user" ? "rounded-br-md bg-[#0b2447] text-white" : "rounded-bl-md border border-line bg-white text-fg"
                      }`}
                    >
                      {m.text}
                    </p>
                    {m.actions && m.actions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {m.actions.map((a, i) => renderAction(a, i))}
                      </div>
                    )}
                    {m.form && (
                      <CallbackForm
                        sent={m.form === "sent"}
                        locale={locale}
                        startedAt={openedAt.current}
                        topic={topic}
                        lastQuestion={lastQuestion}
                        onDone={(text) => {
                          setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, form: "sent" } : x)));
                          push({ from: "bot", text });
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start" aria-label="…">
                  <span className="flex gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-subtle/60 motion-reduce:animate-none" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </span>
                </div>
              )}
            </div>

            {/* quick questions */}
            <div className="border-t border-line bg-white px-3 pt-2.5">
              <p className="px-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-subtle">{t(bot.quickTitle)}</p>
              <div className="flex gap-2 overflow-x-auto pb-2.5 pt-2 [scrollbar-width:thin]">
                {quick.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (f.openCallback) {
                        push({ from: "user", text: t(f.question) });
                        openCallback();
                      } else ask(t(f.question), f);
                    }}
                    className="shrink-0 whitespace-nowrap rounded-full border border-line bg-raised px-3 py-1.5 text-[0.8rem] text-fg transition-colors hover:border-brand hover:bg-brand/10"
                  >
                    {t(f.question)}
                  </button>
                ))}
              </div>
            </div>

            {/* input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
                setInput("");
              }}
              className="flex items-center gap-2 border-t border-line bg-white p-3"
            >
              <label htmlFor="bk-chat-input" className="sr-only">
                {t(bot.placeholder)}
              </label>
              <input
                ref={inputRef}
                id="bk-chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t(bot.placeholder)}
                maxLength={300}
                autoComplete="off"
                className="min-w-0 flex-1 rounded-md border border-line bg-alt px-3.5 py-2.5 text-[0.95rem] text-fg placeholder:text-subtle focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t(bot.send)}
                disabled={!input.trim() || typing}
                className="flex h-11 w-11 items-center justify-center rounded-md bg-brand text-white transition-opacity disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? t(bot.close) : t(bot.launcher)}
        title={t(bot.launcher)}
        className={`float-chat fixed bottom-5 right-5 z-[71] h-14 w-14 items-center justify-center rounded-full bg-[#0b2447] text-brand shadow-[0_12px_30px_-8px_rgb(11_36_71/.6)] ring-2 ring-brand/70 transition-transform duration-300 hover:scale-105 motion-reduce:transition-none sm:bottom-8 sm:right-8 ${
          open ? "hidden sm:flex" : "flex"
        }`}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
}

function CallbackForm({
  sent,
  locale,
  startedAt,
  topic,
  lastQuestion,
  onDone,
}: {
  sent: boolean;
  locale: Lang;
  startedAt: number;
  topic: { type: string; intent: string };
  lastQuestion: string;
  onDone: (message: string) => void;
}) {
  const bot = chatData.bot;
  const t = (x: { en: string; ta: string }) => x[locale] || x.en;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (sent) return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const mobile = validMobile(String(fd.get("mobile") || ""));
    const location = String(fd.get("location") || "").trim();
    if (name.length < 2 || !mobile || location.length < 2) return setError(t(bot.callbackError));
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile,
          location,
          projectType: PROPERTY_TYPES.has(topic.type) ? topic.type : "other",
          intent: ["build", "buy", "other"].includes(topic.intent) ? topic.intent : "other",
          requirements: `Call-back requested from the website chat.${lastQuestion ? ` Last question: "${lastQuestion}"` : ""}`,
          startedAt: startedAt || Date.now() - 10_000,
          locale,
          website: String(fd.get("website") || ""),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string };
      if (!res.ok || !json.id) throw new Error();
      onDone(fillTemplate(t(bot.callbackThanks), locale, { customer: name, id: json.id, mobile }));
    } catch {
      setError(fillTemplate(t(bot.callbackFailed), locale));
    } finally {
      setBusy(false);
    }
  }

  const field = "w-full rounded-md border border-line bg-white px-3 py-2 text-[0.9rem] text-fg placeholder:text-subtle focus:border-brand focus:outline-none";
  return (
    <form onSubmit={submit} className="space-y-2 rounded-xl border border-brand/50 bg-white p-3" noValidate>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input name="name" placeholder={t(bot.callbackName)} aria-label={t(bot.callbackName)} autoComplete="name" maxLength={80} className={field} />
      <input name="mobile" type="tel" inputMode="tel" placeholder={t(bot.callbackMobile)} aria-label={t(bot.callbackMobile)} autoComplete="tel" maxLength={20} className={field} />
      <input name="location" placeholder={t(bot.callbackLocation)} aria-label={t(bot.callbackLocation)} maxLength={120} className={field} />
      {error && (
        <p role="alert" className="text-[0.8rem] text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="w-full rounded-md bg-brand px-3 py-2.5 text-[0.9rem] font-bold text-white disabled:opacity-60">
        {busy ? "…" : t(bot.callbackSubmit)}
      </button>
    </form>
  );
}
