"use client";

// Client Component: uses an IntersectionObserver (browser API) to swing its
// content into view in 3D the first time it scrolls onto the screen.
// Content is visible by default; it is only hidden once JavaScript knows it is
// below the screen, so nothing can get "stuck" invisible.

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** Wait this many milliseconds before animating (for staggered lists). */
  delay?: number;
  className?: string;
}

export default function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show = () => requestAnimationFrame(() => el.classList.add("is-visible"));
    el.classList.add("reveal"); // start hidden (tilted back)

    // Already on screen: play the entrance straight away.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show();
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
