"use client";

import { CLINIC } from "@/lib/amana/content";
import { T } from "./AmanaLang";
import { Icon } from "./Icon";
import { Tilt } from "./Tilt";

// Layered 3D hero scene made only of HTML + CSS transforms (no images, no libraries).
// Sizes are in % of the stage so it scales cleanly from a 320px phone to a wide laptop, and nothing sticks out of the screen.
export function Hero3D() {
  return (
    <div className="am-stage relative mx-auto mt-4 w-full lg:mt-0 max-w-[300px] min-[400px]:max-w-[360px] sm:max-w-[420px] md:max-w-[330px] lg:max-w-[470px]">
      <Tilt max={9} glare={false} className="am-3d relative aspect-[1/1.14] w-full">
        <div className="am-3d am-sway absolute inset-0">
          {/* glow base */}
          <div className="am-grad absolute inset-[14%_3%_3%_3%] rounded-[2.4rem] shadow-[0_50px_100px_-40px_rgba(10,110,107,.85)]" style={{ transform: "translateZ(0)" }}>
            <div className="absolute inset-0 overflow-hidden rounded-[2.4rem]">
              <div className="absolute -end-[18%] -top-[18%] h-[60%] w-[60%] rounded-full bg-white/15" />
              <div className="absolute -bottom-[20%] -start-[12%] h-[62%] w-[62%] rounded-full bg-white/10" />
              <svg viewBox="0 0 200 200" className="absolute -start-[4%] top-[8%] h-[62%] w-[62%] opacity-90" aria-hidden>
                <defs>
                  <linearGradient id="h3Tooth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" />
                    <stop offset="1" stopColor="#c9efeb" />
                  </linearGradient>
                </defs>
                <path d="M100 38c-12-11-30-14-43-5-15 10-18 29-14 46 3 14 8 25 10 39 2 13 4 31 11 41 4 6 11 6 14 0 5-9 7-22 12-30 4-7 10-7 14 0 5 8 7 21 12 30 3 6 10 6 14 0 7-10 9-28 11-41 2-14 7-25 10-39 4-17 1-36-14-46-13-9-31-6-43 5z" fill="url(#h3Tooth)" />
                <path d="M70 62c6-6 14-8 21-5" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>

          {/* phone */}
          <div className="absolute end-[6%] top-[9%] w-[60%]" style={{ transform: "translateZ(30px) rotateZ(4deg)" }}>
            <div className="rounded-[1.9rem] bg-gradient-to-b from-[#1b4452] to-[#0a1d25] p-[3%] shadow-[0_40px_60px_-25px_rgba(0,0,0,.65)] ring-1 ring-white/20">
              <div className="overflow-hidden rounded-[1.6rem] bg-white">
                <div className="am-grad flex items-center gap-2 px-3 py-2.5 text-white">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20"><Icon name="chat" className="h-3.5 w-3.5" /></span>
                  <span className="text-[11px] font-bold leading-none">{CLINIC.name.split(" ")[0]} <span className="font-medium opacity-80"><T en="assistant" ar="المساعد" /></span></span>
                  <span className="ms-auto h-1.5 w-1.5 rounded-full bg-emerald-300" />
                </div>
                <div className="space-y-2 bg-[#f1ece4] px-2.5 py-3 text-[10px] leading-snug sm:text-[11px]">
                  <p className="ms-auto w-fit max-w-[85%] rounded-2xl rounded-ee-sm bg-[#d9fdd3] px-2.5 py-1.5 shadow-sm"><T en="Can I book tomorrow evening?" ar="هل أستطيع الحجز غداً مساءً؟" /></p>
                  <p className="w-fit max-w-[90%] rounded-2xl rounded-es-sm bg-white px-2.5 py-1.5 shadow-sm"><T en="Yes! 5:00 PM is free. Shall I confirm it for you?" ar="نعم! الساعة 5:00 م متاحة. هل أؤكد الحجز؟" /></p>
                  <p className="ms-auto w-fit rounded-2xl rounded-ee-sm bg-[#d9fdd3] px-2.5 py-1.5 shadow-sm"><T en="Yes please" ar="نعم من فضلك" /></p>
                  <div className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-emerald-200">
                    <p className="flex items-center gap-1 font-bold text-emerald-700"><Icon name="check" className="h-3 w-3" /><T en="Booking confirmed" ar="تم تأكيد الحجز" /></p>
                    <p className="mt-0.5 text-[var(--ink)]/65"><T en="Tomorrow · 5:00 PM" ar="غداً · 5:00 م" /></p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* floating glass cards at different depths */}
          <div className="absolute start-[0%] top-[0%]" style={{ transform: "translateZ(55px)" }}>
            <div className="am-float am-glass flex items-center gap-2 rounded-2xl p-2.5 pe-4 shadow-xl sm:gap-3 sm:p-3 ">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--mint)] text-[var(--teal-d)] sm:h-10 sm:w-10"><Icon name="bell" className="h-4 w-4 sm:h-5 sm:w-5" /></span>
            <span className="text-[11px] leading-tight sm:text-sm"><b className="block"><T en="Reminder sent" ar="تم إرسال التذكير" /></b><span className="text-[var(--ink)]/60"><T en="Tomorrow, 5:00 PM" ar="غداً، 5:00 م" /></span></span></div>
          </div>
          <div className="absolute bottom-[3%] start-[0%]" style={{ transform: "translateZ(40px)" }}>
            <div className="am-float am-glass flex items-center gap-2 rounded-2xl p-2.5 pe-4 shadow-xl sm:gap-3 sm:p-3 [animation-delay:-3s]">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e7f9ee] text-[#16a34a] sm:h-10 sm:w-10"><Icon name="check" className="h-4 w-4 sm:h-5 sm:w-5" /></span>
            <span className="text-[11px] leading-tight sm:text-sm"><b className="block"><T en="Booked by assistant" ar="حجز عبر المساعد" /></b><span className="text-[var(--ink)]/60"><T en="in 28 seconds" ar="في 28 ثانية" /></span></span></div>
          </div>
          <div className="absolute bottom-[0%] end-[2%]" style={{ transform: "translateZ(65px)" }}>
            <div className="am-float am-glass flex items-center gap-2 rounded-2xl px-3 py-2 shadow-xl [animation-delay:-1.5s]">
            <span className="text-lg font-extrabold">4.6</span><span className="text-[var(--gold)]">★★★★★</span></div>
          </div>
        </div>
      </Tilt>
    </div>
  );
}
