"use client";

// Client Component: listens to mouse movement and moves a soft teal spotlight
// behind the pointer. It writes the position straight to the element (no state)
// so it stays smooth. Turned off on touch screens and for reduced motion.

import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return;

    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = `translate3d(${e.clientX - 250}px, ${e.clientY - 250}px, 0)`;
      });
    };
    const hide = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-40 h-[500px] w-[500px] rounded-full opacity-0 mix-blend-multiply transition-opacity duration-500"
      style={{ background: "radial-gradient(circle, rgb(25 183 166 / 0.13), transparent 65%)" }}
    />
  );
}
