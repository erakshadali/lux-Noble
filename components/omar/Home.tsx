"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BIZ, CATEGORIES, FAQ, HOW, PHOTOS, SERVICES, SLIDES } from "@/lib/omar/data";
import { draftStore, useStore } from "@/lib/omar/store";
import { fmtDur } from "@/lib/omar/util";
import { Photo, toggleService } from "./ui";

const CAT_PHOTO: Record<string, string> = { cut: "/img/pro/hair/2.jpg", colour: "/img/pro/hair/6.jpg", treat: "/img/pro/hair/3.jpg", bridal: "/img/pro/hair/8.jpg" };

export default function Home() {
  const draft = useStore(draftStore);
  const [slide, setSlide] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const base = BIZ.base;
  const popular = SERVICES.filter((s) => s.popular);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (lightbox === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % PHOTOS.length));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i + PHOTOS.length - 1) % PHOTOS.length));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [lightbox]);

  return (
    <>
      <section className="omar-dark relative isolate flex min-h-[78vh] items-end overflow-hidden bg-[var(--dark)] text-white">
        {SLIDES.map((s, i) => (
          <div key={s.src} className={`omar-slide absolute inset-0 -z-10 ${i === slide ? "on" : ""}`} aria-hidden={i !== slide}>
            <Photo src={s.src} alt="" />
          </div>
        ))}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(18,16,12,0.92),rgba(18,16,12,0.15)_65%,rgba(18,16,12,0.45))]" />
        <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-24 md:pb-20">
          <p className="omar-script text-3xl text-[var(--gold2)] md:text-4xl" key={`s${slide}`}>
            <span className="omar-rise inline-block">{SLIDES[slide].script}</span>
          </p>
          <h1 className="omar-bold mt-1 text-[clamp(3.4rem,13vw,9rem)]" key={`w${slide}`}>
            <span className="omar-rise inline-block">{SLIDES[slide].word}</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-white/80">Hair studio in {BIZ.area}, {BIZ.city}. Choose your services and request your chair in under a minute.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={`${base}/book`} className="omar-btn bg-white text-[var(--bronze)]">
              Book appointment{draft.cart.length ? ` (${draft.cart.length})` : ""} <span className="omar-arrow !bg-[var(--bronze)] !text-white">→</span>
            </Link>
            <Link href={`${base}/services`} className="omar-btn omar-ghost light">
              See services
            </Link>
          </div>
          <div className="mt-8 flex gap-2" role="tablist" aria-label="Slides">
            {SLIDES.map((s, i) => (
              <button key={s.word} type="button" role="tab" aria-selected={i === slide} aria-label={s.word} onClick={() => setSlide(i)} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-10 bg-white" : "w-5 bg-white/40"}`} />
            ))}
          </div>
        </div>
      </section>

      <div className="overflow-hidden bg-[var(--bronze)] py-3 text-white" aria-hidden>
        <div className="omar-marquee omar-bold text-lg tracking-wider">
          {[0, 1].map((k) => (
            <span key={k} className="flex shrink-0 items-center gap-6 pr-6">
              {["Precision cuts", "Colour", "Balayage", "Keratin", "Bridal hair", "Hair spa", "Dubai Marina"].map((w) => (
                <span key={w} className="flex items-center gap-6">
                  {w} <span className="text-[var(--gold2)]">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="omar-script text-3xl text-[var(--gold)]">What we do</p>
        <h2 className="omar-bold mt-1 text-5xl md:text-6xl">Our services</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.key} href={`${base}/services`} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[var(--dark)] text-white">
              <Photo src={CAT_PHOTO[c.key]} alt="" className="transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(18,16,12,0.9),transparent_60%)]" />
              <span className="absolute inset-x-0 bottom-0 p-5">
                <span className="omar-bold block text-3xl">{c.label}</span>
                <span className="mt-1 block text-sm text-white/75">{c.blurb}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold">
                  View <span className="omar-arrow !m-0">→</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="omar-script text-3xl text-[var(--gold)]">Popular</p>
              <h2 className="omar-bold mt-1 text-5xl md:text-6xl">Start here</h2>
            </div>
            <Link href={`${base}/services`} className="font-bold underline">
              All services
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((s) => {
              const on = draft.cart.includes(s.id);
              return (
                <li key={s.id} className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 transition hover:-translate-y-1 hover:shadow-xl">
                  <p className="text-lg font-extrabold">{s.name}</p>
                  <p className="mt-1 flex-1 text-sm text-[var(--muted)]">{s.desc}</p>
                  <p className="mt-3 text-sm font-bold text-[var(--muted)]">About {fmtDur(s.mins)}</p>
                  <button type="button" onClick={() => toggleService(s.id)} aria-pressed={on} className={`omar-btn mt-3 !py-2.5 ${on ? "omar-ghost" : "omar-gold"}`}>
                    {on ? "Added ✓" : "Add to booking"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="omar-script text-3xl text-[var(--gold)]">Simple</p>
        <h2 className="omar-bold mt-1 text-5xl md:text-6xl">How booking works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-[var(--line)] bg-white p-6">
              <span className="omar-bold text-6xl text-[var(--gold)]">{i + 1}</span>
              <p className="mt-2 text-lg font-extrabold">{t}</p>
              <p className="mt-1 text-[var(--muted)]">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="omar-dark bg-[var(--dark)] px-4 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="omar-script text-3xl text-[var(--gold2)]">Inspiration</p>
          <h2 className="omar-bold mt-1 text-5xl md:text-6xl">Hair we love</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {PHOTOS.map((p, i) => (
              <button key={p.src} type="button" onClick={() => setLightbox(i)} className={`group relative overflow-hidden rounded-2xl ${i === 0 || i === 5 ? "row-span-2 aspect-[3/4]" : "aspect-square"}`} aria-label={`Open photo: ${p.alt}`}>
                <Photo src={p.src} alt={p.alt} className="transition duration-500 group-hover:scale-105" />
                <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-3 py-1 text-xs font-bold">{p.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="omar-bold text-5xl md:text-6xl">Questions</h2>
        <div className="mt-6 grid gap-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="omar-card group p-4">
              <summary className="cursor-pointer list-none font-extrabold">
                <span className="flex items-center justify-between gap-3">
                  {q}
                  <span className="text-[var(--gold)] transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-2 text-[var(--muted)]">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[var(--bronze)] px-4 py-16 text-center text-white">
        <p className="omar-script text-3xl text-[var(--gold2)]">Ready?</p>
        <h2 className="omar-bold mt-1 text-5xl md:text-7xl">Book your chair</h2>
        <Link href={`${base}/book`} className="omar-btn mt-7 bg-white text-[var(--bronze)]">
          Book appointment <span className="omar-arrow !bg-[var(--bronze)] !text-white">→</span>
        </Link>
      </section>

      {lightbox !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <div className="relative max-h-[85vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTOS[lightbox].src} alt={PHOTOS[lightbox].alt} className="max-h-[80vh] rounded-2xl object-contain" />
            <p className="mt-3 text-center text-sm text-white/80">{PHOTOS[lightbox].alt}</p>
          </div>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 h-11 w-11 rounded-full bg-white text-xl font-bold text-black" onClick={() => setLightbox(null)}>
            ×
          </button>
          <button
            type="button"
            aria-label="Previous"
            className="absolute left-3 top-1/2 h-11 w-11 rounded-full bg-white text-xl font-bold text-black"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((lightbox + PHOTOS.length - 1) % PHOTOS.length);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next"
            className="absolute right-3 top-1/2 h-11 w-11 rounded-full bg-white text-xl font-bold text-black"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((lightbox + 1) % PHOTOS.length);
            }}
          >
            ›
          </button>
        </div>
      )}
    </>
  );
}
