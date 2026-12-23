"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { emptyLead, greet, labelOf, menu, respond, type Msg, type Reply, type State } from "@/lib/physio/assistant";
import { addBooking, getBookings, takenSet } from "@/lib/physio/bookings";
import { CLINIC, fmtDayLong, fmtTime, parseDay, treatmentById, type Lang } from "@/lib/physio/content";
import { useLang } from "./PhysioLang";
import { LeadCard, MicButton, TreatmentCards, Typed } from "./ChatParts";
import { Icon, Logo } from "./Icon";

type Item = Msg & { id: number };
let uid = 0;
const withId = (m: Msg): Item => ({ ...m, id: ++uid });

export type Trigger = { cmd?: string; n: number } | null;

function BookingTicket({ msg, lang }: { msg: Msg; lang: Lang }) {
  const b = msg.booking!;
  const t = treatmentById(b.service);
  return (
    <div className="mt-2 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--tint)]/60 text-[13px] text-[var(--ink)]">
      <div className="flex items-center justify-between bg-[var(--brand)] px-3 py-1.5 text-white">
        <span className="font-semibold">{lang === "ar" ? "تأكيد الحجز" : "Booking confirmed"}</span>
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold tracking-wider" dir="ltr">{b.ref}</span>
      </div>
      <div className="space-y-1 px-3 py-2">
        <p className="font-semibold">{t?.name[lang]}</p>
        <p className="flex items-center gap-1.5 text-[var(--ink)]/75"><Icon name="calendar" className="h-4 w-4" />{fmtDayLong(parseDay(b.day), lang)}</p>
        <p className="flex items-center gap-1.5 text-[var(--ink)]/75"><Icon name="clock" className="h-4 w-4" />{fmtTime(b.time, lang)}</p>
      </div>
    </div>
  );
}

export function ChatAssistant({
  variant,
  onClose,
  trigger = null,
}: {
  variant: "floating" | "embedded";
  onClose?: () => void;
  trigger?: Trigger;
}) {
  const lang = useLang();
  const [items, setItems] = useState<Item[]>(() => greet(lang).msgs.map(withId));
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const stRef = useRef<State>({ lang, flow: null });
  const alive = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const aiOn = useRef(false);
  const [ai, setAi] = useState(false);
  const run = useRef(0); // bumped by "new chat" so late replies are ignored
  const itemsRef = useRef<Item[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => {
    fetch("/api/physio/chat", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        aiOn.current = !!d?.ai;
        setAi(!!d?.ai);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Keep the visitor's question at the top so the answer is read from its start (short chats just sit at the bottom).
  const follow = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const mine = el.querySelectorAll("[data-me]");
    const me = mine[mine.length - 1];
    if (me) el.scrollTop += me.getBoundingClientRect().top - el.getBoundingClientRect().top - 10;
    else el.scrollTop = 0;
  }, []);
  useEffect(follow, [items, typing, follow]);

  const play = useCallback((reply: Reply) => {
    stRef.current = reply.state;
    if (reply.booking) addBooking(reply.booking);
    busy.current = true;
    setTyping(true);
    let delay = 0;
    const mine = run.current;
    reply.msgs.forEach((m, i) => {
      delay += i === 0 ? 650 : 950;
      window.setTimeout(() => {
        if (!alive.current || mine !== run.current) return;
        setItems((p) => [...p, withId(m)]);
        if (i === reply.msgs.length - 1) {
          setTyping(false);
          busy.current = false;
        }
      }, delay);
    });
  }, []);

  const send = useCallback(
    (value: string, label?: string) => {
      const v = value.trim();
      if (!v || busy.current) return;
      setItems((p) => [...p, withId({ from: "user", text: label ?? labelOf(v, stRef.current.lang) })]);
      setText("");
      const ctx = { now: new Date(), taken: takenSet(getBookings()) };
      const reply = respond(v, stRef.current, { ...ctx, ai: aiOn.current });
      if (!reply.askAi) return play(reply);
      // Open question: ask the real AI. If it is slow or fails, the built-in rules answer instead.
      stRef.current = reply.state;
      busy.current = true;
      setTyping(true);
      const mine = run.current;
      const history = [...itemsRef.current.slice(-7).map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text })), { role: "user", content: v }];
      fetch("/api/physio/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history, lang: reply.state.lang }) })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: { reply?: string; cards?: string[]; chips?: string[]; lead?: Msg["lead"]; ready?: boolean }) => {
          if (!d.reply) return Promise.reject();
          if (!alive.current || mine !== run.current) return;
          busy.current = false;
          setTyping(false);
          const l = reply.state.lang;
          const chips = d.chips?.length ? [menu(l)[0], ...d.chips.filter((c) => !/^(book( an)? appointment|احجز موعد)/i.test(c)).map((c) => ({ label: c, value: c }))] : menu(l);
          setItems((p) => [...p, withId({ from: "bot", text: d.reply!, ai: true, cards: d.cards, lead: d.ready ? (d.lead ?? emptyLead) : undefined, quick: chips })]);
        })
        .catch(() => {
          if (!alive.current || mine !== run.current) return;
          busy.current = false;
          play(respond(v, stRef.current, ctx));
        });
    },
    [play],
  );

  const reset = () => {
    run.current++;
    busy.current = false;
    stRef.current = { lang, flow: null };
    setTyping(false);
    setText("");
    setItems(greet(lang).msgs.map(withId));
  };

  // Commands sent from buttons elsewhere on the page ("Book now", "Chat with the assistant").
  const lastTrigger = useRef<number>(0);
  useEffect(() => {
    if (!trigger?.cmd || trigger.n === lastTrigger.current) return;
    lastTrigger.current = trigger.n;
    send(trigger.cmd);
  }, [trigger, send]);

  const last = items[items.length - 1];
  const showQuick = !typing && last?.from === "bot" && last.quick?.length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#efeae2]">
      <div className={`flex shrink-0 items-center gap-2 bg-gradient-to-r from-[#087a46] to-[#0ea05a] px-3 pb-3 text-white sm:gap-3 sm:px-4 ${variant === "embedded" ? "pt-7" : "pt-3"}`}>
        <div className="relative">
          <Logo className="h-10 w-10 rounded-xl ring-2 ring-white/30" />
          <span className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-[#087a46] bg-[#4ade80]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold leading-tight [overflow-wrap:anywhere]">{lang === "ar" ? `مساعد ${CLINIC.nameAr}` : `${CLINIC.name} Assistant`}</p>
          <p className="truncate text-xs text-white/80">{ai ? (lang === "ar" ? "مساعد ذكي · يرد خلال ثوانٍ" : "AI assistant · replies in seconds") : lang === "ar" ? "متصل · يرد فوراً" : "Online · replies instantly"}</p>
        </div>
        <button type="button" onClick={reset} aria-label={lang === "ar" ? "محادثة جديدة" : "New chat"} title={lang === "ar" ? "محادثة جديدة" : "New chat"} className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/15">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
        </button>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={lang === "ar" ? "إغلاق" : "Close"} className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/15">
            <Icon name="close" />
          </button>
        )}
      </div>

      <div ref={scroller} className="ph-chat-bg min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-4" aria-live="polite">
        <p className="mx-auto w-fit rounded-full bg-white/80 px-3 py-1 text-[11px] text-[var(--ink)]/60 shadow-sm">
          {CLINIC.demo ? (lang === "ar" ? "مساعد تجريبي · تفاصيل العيادة نموذجية" : "Demo assistant · sample clinic details") : lang === "ar" ? "متصل · نرد خلال ثوانٍ" : "Online · replies in seconds"}
        </p>
        {items.map((m) => {
          const mine = m.from === "user";
          return (
            <div key={m.id} data-me={mine || undefined} className={`ph-pop flex min-w-0 flex-col ${mine ? "items-end" : "items-start"}`}>
              <div className={`max-w-[86%] rounded-2xl px-3.5 py-2 text-[14.5px] leading-relaxed shadow-sm ${mine ? "rounded-ee-md bg-[#d9fdd3] text-[#111b21]" : "rounded-es-md bg-white text-[#111b21]"}`}>
                <p className="whitespace-pre-line [overflow-wrap:anywhere]" dir="auto">{m.ai ? <Typed text={m.text} onTick={follow} /> : m.text}</p>
                {m.ai && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[var(--tint)] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--brand-d)]">
                    <Icon name="target" className="h-3 w-3" />
                    {lang === "ar" ? "ذكاء اصطناعي" : "AI answer"}
                  </span>
                )}
                {m.booking && <BookingTicket msg={m} lang={lang} />}
                {m.lead && <LeadCard lead={m.lead} lang={lang} />}
                {m.links && (
                  <div className="mt-2 flex flex-col gap-1.5">
                    {m.links.map((l) => (
                      <a key={l.href} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-3 py-2 text-center text-[13px] font-semibold text-white transition hover:bg-[var(--brand-d)]">
                        <Icon name={l.href.includes("wa.me") ? "whatsapp" : l.href.startsWith("tel:") ? "phone" : "pin"} className="h-4 w-4 shrink-0" />
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {m.cards?.length ? <TreatmentCards ids={m.cards} lang={lang} onBook={(id) => send(`svc:${id}`)} onAsk={(name) => send(lang === "ar" ? `أخبرني عن ${name}` : `Tell me about ${name}`, undefined)} /> : null}
            </div>
          );
        })}
        {typing && (
          <div className="flex justify-start">
            <div className="ph-typing flex gap-1 rounded-2xl rounded-es-md bg-white px-4 py-3 shadow-sm" aria-label="typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        {showQuick ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {last.quick!.map((q) => (
              <button key={q.value} type="button" dir="auto" onClick={() => send(q.value, q.label)} className="rounded-full border border-[var(--brand)]/40 bg-white px-3.5 py-2 text-[13px] font-semibold text-[var(--brand-d)] shadow-sm transition hover:bg-[var(--brand)] hover:text-white active:scale-95">
                {q.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex shrink-0 items-center gap-2 border-t border-black/5 bg-[#f7f5f2] px-3 py-2.5"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          dir="auto"
          enterKeyHint="send"
          autoComplete="off"
          aria-label={lang === "ar" ? "اكتب رسالتك" : "Type your message"}
          placeholder={lang === "ar" ? "اكتب رسالتك…" : "Type a message…"}
          className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-4 py-2.5 text-base text-[#111b21] outline-none transition placeholder:text-black/40 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20"
        />
        <MicButton lang={lang} onText={setText} />
        <button type="submit" disabled={!text.trim() || typing} aria-label={lang === "ar" ? "إرسال" : "Send"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-white transition enabled:hover:bg-[var(--brand-d)] disabled:opacity-40">
          <Icon name="send" className="h-5 w-5 rtl:-scale-x-100" />
        </button>
      </form>
      <div className="ph-chatnote flex shrink-0 justify-between gap-2 bg-[#f7f5f2] px-4 pb-[calc(.5rem+env(safe-area-inset-bottom))] text-[11px] leading-snug text-[var(--ink)]/55">
        <span>{lang === "ar" ? "مساعد آلي. تؤكد العيادة الأسعار والمواعيد." : "Automated assistant. The clinic confirms prices and times."}</span>
        <a href={`https://wa.me/${CLINIC.wa}`} target="_blank" rel="noreferrer" className="shrink-0 font-semibold text-[var(--brand-d)] underline">{lang === "ar" ? "تحدث مع شخص" : "Talk to a person"}</a>
      </div>
      {variant === "floating" && <p className="sr-only">{CLINIC.name}</p>}
    </div>
  );
}

// Floating button + chat window shown on every page.
export function ChatLauncher() {
  const lang = useLang();
  const pathname = usePathname() ?? "";
  const onAssistantPage = pathname.endsWith("/assistant");
  const onBookPage = pathname.endsWith("/book");
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [trigger, setTrigger] = useState<Trigger>(null);
  const [nudge, setNudge] = useState(false);
  const count = useRef(0);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const cmd = (e as CustomEvent<{ cmd?: string }>).detail?.cmd;
      setMounted(true);
      setOpen(true);
      setNudge(false);
      if (cmd) setTrigger({ cmd, n: ++count.current });
    };
    window.addEventListener("physio:open-chat", onOpen);
    const t = window.setTimeout(() => setNudge(true), 5000);
    return () => {
      window.removeEventListener("physio:open-chat", onOpen);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Stop the page behind the chat scrolling on phones.
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 639px), (max-height: 539px)").matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Phones: when the keyboard opens, shrink the chat to the part of the screen that is still visible.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const p = panel.current;
    if (!open || !vv || !p) return;
    const fit = () => {
      const kb = vv.scale < 1.05 && window.innerHeight - vv.height > 150;
      const gap = window.matchMedia("(min-width: 640px) and (min-height: 540px)").matches ? 8 : 0;
      p.style.top = kb ? `${vv.offsetTop + gap}px` : "";
      p.style.height = kb ? `${vv.height - 2 * gap}px` : "";
      p.style.bottom = kb ? "auto" : "";
      p.toggleAttribute("data-kb", kb);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [open, mounted]);

  // The assistant page already shows the chat on larger screens; phones get the full-screen window there too.
  return (
    <div className={onAssistantPage ? "ph-phoneonly" : "contents"}>
      {mounted && (
        <div
          ref={panel}
          role="dialog"
          aria-label={lang === "ar" ? `مساعد ${CLINIC.nameAr}` : `${CLINIC.name} assistant`}
          aria-hidden={!open}
          className={`ph-sheet ph-chatwin z-[70] flex flex-col overflow-hidden bg-white shadow-2xl ${open ? "" : "hidden"}`}
        >
          <ChatAssistant key={lang} variant="floating" onClose={() => setOpen(false)} trigger={trigger} />
        </div>
      )}

      {!open && nudge && (
        <button
          type="button"
          onClick={() => {
            setMounted(true);
            setOpen(true);
            setNudge(false);
          }}
          className="ph-pop fixed bottom-24 end-5 z-[60] hidden max-w-[240px] rounded-2xl rounded-ee-sm bg-white px-4 py-3 text-start text-sm font-medium text-[var(--ink)] shadow-xl ring-1 ring-black/5 sm:block"
        >
          {lang === "ar" ? "👋 اسألني عن العلاجات أو احجز موعدك في 30 ثانية" : "👋 Ask me about treatments or book in 30 seconds"}
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setMounted(true);
          setOpen((o) => !o);
          setNudge(false);
        }}
        aria-label={open ? (lang === "ar" ? "إغلاق المساعد" : "Close assistant") : lang === "ar" ? "افتح المساعد" : "Open assistant"}
        className={`ph-launch fixed bottom-5 end-5 z-[60] grid h-[58px] w-[58px] place-items-center rounded-full bg-gradient-to-br from-[#2bd67b] to-[#087a46] text-white shadow-[0_12px_30px_-8px_rgba(8,120,70,0.7)] transition hover:scale-105 active:scale-95 ${open || onBookPage ? "max-sm:hidden" : ""}`}
      >
        <Icon name={open ? "close" : "target"} className="h-7 w-7" />
      </button>
    </div>
  );
}
