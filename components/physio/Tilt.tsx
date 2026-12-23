"use client";

import { useRef } from "react";

// Pointer-driven 3D tilt with a soft light glare. Only on devices with a real mouse; touch and reduced-motion users get a flat card.
export function Tilt({ children, className = "", max = 8, glare = true }: { children: React.ReactNode; className?: string; max?: number; glare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || !fine()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.dataset.live = "1";
  }
  function leave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.dataset.live = "0";
  }

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`ph-tilt ${glare ? "ph-tilt-glare" : ""} ${className}`}>
      {children}
    </div>
  );
}
