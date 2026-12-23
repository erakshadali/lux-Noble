// The Motion Physio demo assistant: a small rule-based engine that works in English and Arabic.
// It answers common questions, books appointments step by step, and hands over to the doctor.
// The production version on the clinic's WhatsApp Business number would use the same flow with a
// real AI model behind it. Prices, hours and treatments here are SAMPLE content.

import type { Booking } from "./bookings";
import { makeRef } from "./bookings";
import {
  CLINIC,
  HOURS,
  TREATMENTS,
  WEEK_ORDER,
  fmtDay,
  fmtDayLong,
  fmtTime,
  fmtWeekday,
  hoursText,
  isoDay,
  money,
  nextOpenDays,
  parseDay,
  slotsFor,
  treatmentById,
  waLink,
  type Lang,
} from "./content";

export type Quick = { label: string; value: string };
export type Link = { label: string; href: string };
export type Msg = {
  from: "bot" | "user";
  text: string;
  quick?: Quick[];
  links?: Link[];
  booking?: Booking;
  ai?: boolean;
  cards?: string[]; // treatment ids shown as swipeable cards
  lead?: { name: string; phone: string; service: string; note: string }; // shows the "call me back" form
};

type Step = "service" | "day" | "time" | "name" | "phone" | "confirm";
export type Flow = null | { step: Step; svc?: string; day?: string; time?: string; name?: string; phone?: string };
export type State = { lang: Lang; flow: Flow };
export type Reply = { msgs: Msg[]; state: State; booking?: Booking; askAi?: boolean };
export type Ctx = { now: Date; taken: Set<string>; ai?: boolean };

const tx = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);
const bot = (text: string, extra: Partial<Msg> = {}): Msg => ({ from: "bot", text, ...extra });

const TOKEN = /^(cmd|svc|day|time):/;
const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

export const menu = (lang: Lang): Quick[] => [
  { label: tx(lang, "Book appointment", "احجز موعداً"), value: "cmd:book" },
  { label: tx(lang, "Treatments & prices", "العلاجات والأسعار"), value: "cmd:treatments" },
  { label: tx(lang, "Opening hours", "مواعيد العمل"), value: "cmd:hours" },
  { label: tx(lang, "Location", "الموقع"), value: "cmd:location" },
  { label: tx(lang, "Talk to a therapist", "تحدث مع المعالج"), value: "cmd:doctor" },
];

export const callbackChip = (lang: Lang): Quick => ({ label: tx(lang, "Request a call back", "اطلب اتصالاً"), value: "cmd:callback" });
export const emptyLead = { name: "", phone: "", service: "", note: "" };

const cancelChip = (lang: Lang): Quick => ({ label: tx(lang, "Cancel", "إلغاء"), value: "cmd:cancel" });

// Text shown in the chat bubble when a chip is tapped.
export function labelOf(value: string, lang: Lang): string {
  if (value.startsWith("svc:")) {
    const t = treatmentById(value.slice(4));
    if (t) return t.name[lang];
  }
  const map: Record<string, [string, string]> = {
    "cmd:book": ["Book appointment", "احجز موعداً"],
    "cmd:treatments": ["Treatments & prices", "العلاجات والأسعار"],
    "cmd:hours": ["Opening hours", "مواعيد العمل"],
    "cmd:location": ["Location", "الموقع"],
    "cmd:doctor": ["Talk to a therapist", "تحدث مع المعالج"],
    "cmd:cancel": ["Cancel", "إلغاء"],
    "cmd:yes": ["Yes, confirm", "نعم، أكّد"],
    "cmd:days": ["Another day", "يوم آخر"],
    "cmd:callback": ["Request a call back", "اطلب اتصالاً"],
  };
  const m = map[value];
  return m ? m[lang === "ar" ? 1 : 0] : value;
}

export function greet(lang: Lang): Reply {
  return {
    state: { lang, flow: null },
    msgs: [
      bot(
        tx(
          lang,
          `Hello! 👋 I'm the ${CLINIC.name} assistant. I can answer your questions, book your appointment and send you a reminder, in English or Arabic. How can I help?`,
          `مرحباً! 👋 أنا مساعد ${CLINIC.nameAr}. أستطيع الإجابة عن أسئلتك وحجز موعدك وإرسال تذكير لك، بالعربية أو الإنجليزية. كيف أساعدك؟`,
        ),
        { quick: menu(lang) },
      ),
    ],
  };
}

const hoursMessage = (lang: Lang) => {
  const lines = WEEK_ORDER.map((d) => `${fmtWeekday(d, lang)}: ${hoursText(d, lang)}`);
  return `${tx(lang, CLINIC.demo ? "Our opening hours (sample):" : "Our opening hours:", CLINIC.demo ? "مواعيد العمل (نموذجية):" : "مواعيد العمل:")}\n${lines.join("\n")}`;
};

function dayChips(lang: Lang, ctx: Ctx): Quick[] {
  return nextOpenDays(ctx.now, 5).map((d) => ({ label: fmtDay(d, lang), value: `day:${isoDay(d)}` }));
}

function serviceChips(lang: Lang): Quick[] {
  return TREATMENTS.map((t) => ({ label: t.name[lang], value: `svc:${t.id}` }));
}

function askDay(lang: Lang, svc: string, ctx: Ctx): Reply {
  const t = treatmentById(svc);
  return {
    state: { lang, flow: { step: "day", svc } },
    msgs: [
      bot(
        tx(lang, `Great choice: ${t?.name.en}. Which day suits you?`, `اختيار ممتاز: ${t?.name.ar}. أي يوم يناسبك؟`),
        { quick: [...dayChips(lang, ctx), cancelChip(lang)] },
      ),
    ],
  };
}

function askTime(lang: Lang, flow: NonNullable<Flow>, day: string, ctx: Ctx): Reply {
  const slots = slotsFor(parseDay(day), ctx.now, ctx.taken);
  if (!slots.length) {
    return {
      state: { lang, flow: { ...flow, step: "day", day: undefined } },
      msgs: [
        bot(tx(lang, "That day is fully booked. Please pick another day.", "هذا اليوم محجوز بالكامل. اختر يوماً آخر من فضلك."), {
          quick: [...dayChips(lang, ctx), cancelChip(lang)],
        }),
      ],
    };
  }
  return {
    state: { lang, flow: { ...flow, step: "time", day } },
    msgs: [
      bot(
        tx(lang, `Available times on ${fmtDayLong(parseDay(day), "en")}:`, `الأوقات المتاحة يوم ${fmtDayLong(parseDay(day), "ar")}:`),
        {
          quick: [
            ...slots.slice(0, 9).map((t) => ({ label: fmtTime(t, lang), value: `time:${t}` })),
            { label: tx(lang, "Another day", "يوم آخر"), value: "cmd:days" },
          ],
        },
      ),
    ],
  };
}

const handoff = (lang: Lang, topic?: string): Msg =>
  bot(
    tx(
      lang,
      `I'll pass this to the therapist team. For anything urgent, please call ${CLINIC.phone}. You can also continue the chat on WhatsApp:`,
      `سأحوّل طلبك إلى فريق المعالجين. في الحالات العاجلة يرجى الاتصال على ${CLINIC.phone}. ويمكنك أيضاً متابعة المحادثة عبر واتساب:`,
    ),
    {
      links: [
        {
          label: tx(lang, "Continue on WhatsApp", "تابع عبر واتساب"),
          href: waLink(topic ?? tx(lang, `Hello ${CLINIC.name}, I would like to speak with a therapist.`, `مرحباً ${CLINIC.nameAr}، أود التحدث مع المعالج.`)),
        },
        { label: tx(lang, `Call ${CLINIC.phone}`, `اتصل ${CLINIC.phone}`), href: `tel:${CLINIC.tel}` },
      ],
      quick: [callbackChip(lang), ...menu(lang).slice(0, 2)],
    },
  );

function bookingCard(lang: Lang, b: Booking): string {
  const t = treatmentById(b.service);
  return tx(
    lang,
    `✅ You're booked!\n${t?.name.en}\n${fmtDayLong(parseDay(b.day), "en")} at ${fmtTime(b.time, "en")}\nRef: ${b.ref}`,
    `✅ تم حجز موعدك!\n${t?.name.ar}\n${fmtDayLong(parseDay(b.day), "ar")} الساعة ${fmtTime(b.time, "ar")}\nرقم الحجز: ${b.ref}`,
  );
}

function runFlow(input: string, st: State, ctx: Ctx): Reply {
  const lang = st.lang;
  const flow = st.flow as NonNullable<Flow>;

  if (input === "cmd:cancel" || /^(cancel|stop|never ?mind|الغاء|إلغاء|الغ)$/i.test(input)) {
    return {
      state: { lang, flow: null },
      msgs: [bot(tx(lang, "No problem, I cancelled that. Anything else?", "لا مشكلة، تم الإلغاء. هل من شيء آخر؟"), { quick: menu(lang) })],
    };
  }

  switch (flow.step) {
    case "service": {
      const id = input.startsWith("svc:") ? input.slice(4) : TREATMENTS.find((t) => t.keys.test(input))?.id;
      if (id && treatmentById(id)) return askDay(lang, id, ctx);
      return {
        state: st,
        msgs: [bot(tx(lang, "Which treatment would you like to book?", "ما العلاج الذي تود حجزه؟"), { quick: [...serviceChips(lang), cancelChip(lang)] })],
      };
    }
    case "day": {
      if (input === "cmd:days") return askDay(lang, flow.svc ?? "checkup", ctx);
      let day = input.startsWith("day:") ? input.slice(4) : "";
      if (!day) {
        const days = nextOpenDays(ctx.now, 5);
        if (/(today|اليوم)/i.test(input) && days[0] && isoDay(days[0]) === isoDay(ctx.now)) day = isoDay(days[0]);
        else if (/(tomorrow|غدا|غداً|بكرة|بكره)/i.test(input)) {
          const tm = new Date(ctx.now.getFullYear(), ctx.now.getMonth(), ctx.now.getDate() + 1);
          day = HOURS[tm.getDay()].length ? isoDay(tm) : days.find((d) => d > tm) ? isoDay(days.find((d) => d > tm)!) : "";
        }
      }
      if (day) return askTime(lang, flow, day, ctx);
      return {
        state: st,
        msgs: [bot(tx(lang, "Please choose a day from the options below.", "اختر يوماً من الخيارات أدناه من فضلك."), { quick: [...dayChips(lang, ctx), cancelChip(lang)] })],
      };
    }
    case "time": {
      if (input === "cmd:days") return askDay(lang, flow.svc ?? "checkup", ctx);
      const time = input.startsWith("time:") ? input.slice(5) : "";
      const ok = time && flow.day && slotsFor(parseDay(flow.day), ctx.now, ctx.taken).includes(time);
      if (ok) {
        return {
          state: { lang, flow: { ...flow, step: "name", time } },
          msgs: [
            bot(
              tx(
                lang,
                `Perfect, ${fmtTime(time, "en")} on ${fmtDayLong(parseDay(flow.day!), "en")}. What is your name?`,
                `ممتاز، الساعة ${fmtTime(time, "ar")} يوم ${fmtDayLong(parseDay(flow.day!), "ar")}. ما اسمك؟`,
              ),
            ),
          ],
        };
      }
      return askTime(lang, flow, flow.day!, ctx);
    }
    case "name": {
      const name = input.replace(/\s+/g, " ").trim();
      if (name.length >= 2 && name.length <= 60 && !TOKEN.test(name)) {
        return {
          state: { lang, flow: { ...flow, step: "phone", name } },
          msgs: [
            bot(
              tx(
                lang,
                `Thank you, ${name}. What is your phone number? I'll send your reminder on WhatsApp.`,
                `شكراً ${name}. ما رقم هاتفك؟ سأرسل لك التذكير عبر واتساب.`,
              ),
            ),
          ],
        };
      }
      return { state: st, msgs: [bot(tx(lang, "Please type your name.", "من فضلك اكتب اسمك."))] };
    }
    case "phone": {
      const phone = input.replace(/[\s\-()]/g, "");
      if (/^\+?\d{7,15}$/.test(phone)) {
        const t = treatmentById(flow.svc!);
        return {
          state: { lang, flow: { ...flow, step: "confirm", phone } },
          msgs: [
            bot(
              tx(
                lang,
                `Please confirm your appointment:\n• ${t?.name.en}\n• ${fmtDayLong(parseDay(flow.day!), "en")} at ${fmtTime(flow.time!, "en")}\n• ${flow.name}\n• ${phone}`,
                `يرجى تأكيد موعدك:\n• ${t?.name.ar}\n• ${fmtDayLong(parseDay(flow.day!), "ar")} الساعة ${fmtTime(flow.time!, "ar")}\n• ${flow.name}\n• ${phone}`,
              ),
              { quick: [{ label: tx(lang, "Yes, confirm", "نعم، أكّد"), value: "cmd:yes" }, cancelChip(lang)] },
            ),
          ],
        };
      }
      return {
        state: st,
        msgs: [bot(tx(lang, "That number looks incomplete. Please send it with the country code, for example +968 9X XXX XXX.", "يبدو الرقم غير مكتمل. أرسله مع رمز الدولة، مثال: +968 9X XXX XXX."))],
      };
    }
    case "confirm": {
      if (input === "cmd:yes" || /^(yes|confirm|ok|okay|sure|نعم|تأكيد|أكد|أكّد|موافق)$/i.test(input)) {
        const booking: Booking = {
          id: `${Date.now()}`,
          ref: makeRef(),
          service: flow.svc!,
          day: flow.day!,
          time: flow.time!,
          name: flow.name!,
          phone: flow.phone!,
          createdAt: Date.now(),
          lang,
          source: "assistant",
        };
        const t = treatmentById(booking.service);
        const summary = `${t?.name.en} / ${booking.day} ${booking.time} / ${booking.name} / ${booking.ref}`;
        return {
          booking,
          state: { lang, flow: null },
          msgs: [
            bot(bookingCard(lang, booking), { booking }),
            bot(
              tx(
                lang,
                "You'll get a WhatsApp reminder 24 hours before your visit. If you need to change anything, just message me here.",
                "ستصلك رسالة تذكير على واتساب قبل موعدك بـ 24 ساعة. إذا أردت تغيير أي شيء، راسلني هنا.",
              ),
              {
                links: [{ label: tx(lang, "Send details to the clinic on WhatsApp", "أرسل التفاصيل للعيادة عبر واتساب"), href: waLink(`Hello ${CLINIC.name}, I booked: ${summary}`) }],
                quick: menu(lang).slice(1, 4),
              },
            ),
          ],
        };
      }
      return {
        state: st,
        msgs: [bot(tx(lang, "Shall I confirm this appointment?", "هل أؤكد هذا الموعد؟"), { quick: [{ label: tx(lang, "Yes, confirm", "نعم، أكّد"), value: "cmd:yes" }, cancelChip(lang)] })],
      };
    }
  }
}

function startBooking(lang: Lang, ctx: Ctx, svc?: string): Reply {
  if (svc) return askDay(lang, svc, ctx);
  return {
    state: { lang, flow: { step: "service" } },
    msgs: [bot(tx(lang, "Happy to help you book. Which treatment do you need?", "يسعدني مساعدتك في الحجز. ما العلاج الذي تحتاجه؟"), { quick: [...serviceChips(lang), cancelChip(lang)] })],
  };
}

export function respond(raw: string, st: State, ctx: Ctx): Reply {
  const input = raw.trim();
  let lang = st.lang;
  if (!TOKEN.test(input)) {
    if (isArabic(input)) lang = "ar";
    else if (/[A-Za-z]{2,}/.test(input)) lang = "en";
  }
  const state: State = { lang, flow: st.flow };

  if (state.flow) return runFlow(input, state, ctx);

  // Quick-reply commands
  if (input === "cmd:book") return startBooking(lang, ctx);
  if (input.startsWith("svc:")) return startBooking(lang, ctx, input.slice(4));
  if (input === "cmd:treatments")
    return {
      state: { lang, flow: null },
      msgs: [
        bot(tx(lang, CLINIC.demo ? "Here are our treatments with sample starting prices. Swipe to see them all." : "Here are our treatments with starting prices. Swipe to see them all.", CLINIC.demo ? "علاجاتنا مع أسعار بداية نموذجية. مرّر لرؤيتها كلها." : "علاجاتنا مع أسعار البداية. مرّر لرؤيتها كلها."), {
          cards: TREATMENTS.map((t) => t.id),
          quick: [menu(lang)[0], callbackChip(lang)],
        }),
      ],
    };
  if (input === "cmd:callback")
    return {
      state,
      msgs: [bot(tx(lang, "Sure. Leave your name and number and the clinic will contact you.", "بالتأكيد. اترك اسمك ورقمك وستتواصل معك العيادة."), { lead: emptyLead })],
    };
  if (input === "cmd:hours") return { state, msgs: [bot(hoursMessage(lang), { quick: [menu(lang)[0], menu(lang)[3]] })] };
  if (input === "cmd:location")
    return {
      state,
      msgs: [
        bot(tx(lang, `We're in ${CLINIC.city.en}. Tap below for directions or to call us.`, `نحن في ${CLINIC.city.ar}. اضغط أدناه للاتجاهات أو للاتصال بنا.`), {
          links: [
            { label: tx(lang, "Open in Google Maps", "افتح في خرائط جوجل"), href: CLINIC.maps },
            { label: tx(lang, `Call ${CLINIC.phone}`, `اتصل ${CLINIC.phone}`), href: `tel:${CLINIC.tel}` },
          ],
          quick: [menu(lang)[0]],
        }),
      ],
    };
  if (input === "cmd:doctor") return { state, msgs: [handoff(lang)] };

  // Free text
  const has = (en: RegExp, ar: RegExp) => en.test(input) || ar.test(input);

  if (has(/\b(emergenc|urgent|chest pain|can.?t feel|numb(ness)? (in|around)|lost? control|bladder|can.?t walk|sudden weakness|fell badly|severe pain)\b/i, /(طوارئ|عاجل|ألم شديد|وجع شديد|خدر|لا أستطيع المشي|ضعف مفاجئ|ألم في الصدر)/))
    return {
      state,
      msgs: [
        bot(
          tx(
            lang,
            `I'm sorry you're in pain. For chest pain, numbness, losing bladder control, sudden weakness or a bad fall, please call ${CLINIC.phone} now or go to the nearest emergency room. For other pain I can find the earliest assessment slot for you.`,
            `أنا آسف لأنك تتألم. في حالات ألم الصدر أو الخدر أو فقدان التحكم بالمثانة أو الضعف المفاجئ أو السقوط الشديد، اتصل على ${CLINIC.phone} الآن أو توجه لأقرب طوارئ. وللألم العادي يمكنني إيجاد أقرب موعد تقييم لك.`,
          ),
          {
            links: [{ label: tx(lang, `Call ${CLINIC.phone}`, `اتصل ${CLINIC.phone}`), href: `tel:${CLINIC.tel}` }],
            quick: [{ label: tx(lang, "Book earliest assessment", "احجز أقرب تقييم"), value: "svc:assessment" }, menu(lang)[4]],
          },
        ),
      ],
    };

  if (has(/\b(hours?|open|opening|close|closing|timings?|working|when are you)\b/i, /(مواعيد العمل|ساعات|دوام|تفتح|تفتحون|يفتح|متى تفتح|اوقات|أوقات)/))
    return respond("cmd:hours", state, ctx);

  const treat = TREATMENTS.find((t) => t.keys.test(input));
  const wantsBook = has(/\b(book|appointment|reserve|schedule|visit|slot)\b/i, /(موعد|احجز|أحجز|حجز|ابغى|أبغى|أريد|اريد)/);
  const wantsPrice = has(/\b(price|prices|cost|how much|fees?|rates?|charge|omr)\b/i, /(سعر|اسعار|أسعار|كم|تكلفة|بكم|كلفة|تكاليف)/);

  if (wantsBook) return startBooking(lang, ctx, treat?.id);

  // The real AI answers open questions (booking, hours, location, emergencies and the doctor hand-off stay rule-based).
  if (
    ctx.ai &&
    !has(/^(hi|hello|hey|hii+|salam|assalam|good (morning|afternoon|evening))\b/i, /(مرحبا|مرحباً|السلام|اهلا|أهلا|هلا|صباح|مساء)/) &&
    !has(/\b(thanks?|thank you|thx|shukran)\b/i, /(شكرا|شكراً|مشكور|يعطيك|جزاك)/) &&
    !has(/\b(where|location|address|map|directions?|find you)\b/i, /(وين|اين|أين|موقع|الموقع|عنوان|خريطة)/) &&
    !has(/\b(doctor|therapist|physio|human|person|speak|talk|call me|someone)\b/i, /(دكتور|طبيب|موظف|اتكلم|أتكلم|اكلم|أكلم|شخص)/) &&
    !/^(arabic|عربي|عربية|english|انجليزي|إنجليزي|انجليزية)$/i.test(input)
  )
    return { state, msgs: [], askAi: true };

  if (treat) {
    return {
      state,
      msgs: [
        bot(
          tx(
            lang,
            `${treat.name.en}: ${treat.desc.en}\nFrom ${money(treat.from, "en")}${CLINIC.demo ? " (sample price)" : ""}, about ${treat.mins} minutes.`,
            `${treat.name.ar}: ${treat.desc.ar}\nمن ${money(treat.from, "ar")}${CLINIC.demo ? " (سعر نموذجي)" : ""}، حوالي ${treat.mins} دقيقة.`,
          ),
          { cards: [treat.id], quick: [{ label: tx(lang, "All treatments", "كل العلاجات"), value: "cmd:treatments" }, callbackChip(lang)] },
        ),
      ],
    };
  }

  if (wantsPrice) return respond("cmd:treatments", state, ctx);

  if (has(/\b(where|location|address|map|directions?|find you)\b/i, /(وين|اين|أين|موقع|الموقع|عنوان|خريطة)/)) return respond("cmd:location", state, ctx);

  if (has(/\b(doctor|therapist|physio|human|person|speak|talk|call me|someone)\b/i, /(دكتور|طبيب|موظف|اتكلم|أتكلم|اكلم|أكلم|شخص)/)) return { state, msgs: [handoff(lang)] };

  if (has(/\b(insurance|insured|pay|payment|card|cash|installment)\b/i, /(تأمين|دفع|كاش|بطاقة|تقسيط)/))
    return {
      state,
      msgs: [
        bot(
          tx(lang, "Payment and insurance options are confirmed by the clinic. Shall I ask the team to reply to you?", "خيارات الدفع والتأمين تؤكدها العيادة. هل تريد أن يرد عليك الفريق؟"),
          { quick: [menu(lang)[4], menu(lang)[0]] },
        ),
      ],
    };

  if (has(/\b(remind|reminder|notification)\b/i, /(تذكير|تذكرني|تنبيه)/))
    return {
      state,
      msgs: [
        bot(
          tx(
            lang,
            "Yes! After you book, I send a WhatsApp reminder 24 hours before your visit, and a short follow-up afterwards. Patients can reply to confirm or reschedule.",
            "نعم! بعد الحجز أرسل لك تذكيراً عبر واتساب قبل موعدك بـ 24 ساعة، ثم رسالة متابعة بعد الزيارة. ويمكن للمريض الرد للتأكيد أو تغيير الموعد.",
          ),
          { quick: [menu(lang)[0]] },
        ),
      ],
    };

  if (has(/^(hi|hello|hey|hii+|salam|assalam|good (morning|afternoon|evening))\b/i, /(مرحبا|مرحباً|السلام|اهلا|أهلا|هلا|صباح|مساء)/)) return greet(lang);

  if (has(/\b(thanks?|thank you|thx|shukran)\b/i, /(شكرا|شكراً|مشكور|يعطيك|جزاك)/))
    return { state, msgs: [bot(tx(lang, "You're welcome! 😊 Is there anything else I can help with?", "العفو! 😊 هل هناك شيء آخر أساعدك به؟"), { quick: menu(lang).slice(0, 3) })] };

  if (/^(arabic|عربي|عربية)$/i.test(input)) return greet("ar");
  if (/^(english|انجليزي|إنجليزي|انجليزية)$/i.test(input)) return greet("en");

  return {
    state,
    msgs: [
      bot(
        tx(
          lang,
          "I'm not fully sure about that one. I can pass it to the team, or help with one of these:",
          "لست متأكداً تماماً من ذلك. يمكنني تحويل سؤالك إلى الفريق أو مساعدتك في أحد الخيارات التالية:",
        ),
        { quick: menu(lang) },
      ),
    ],
  };
}
