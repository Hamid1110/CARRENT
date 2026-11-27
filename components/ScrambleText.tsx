"use client";

// Client Component: when the text scrolls into view, its letters "decode" from
// random characters into the real word. Uses an IntersectionObserver and a timer,
// and writes straight to the element so nothing re-renders.

import { useEffect, useRef } from "react";

interface ScrambleTextProps {
  text: string;
  className?: string;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";

export default function ScrambleText({ text, className = "" }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    const run = () => {
      let frame = 0;
      const total = text.length * 2 + 8;
      timer = window.setInterval(() => {
        frame++;
        const revealed = Math.floor((frame / total) * text.length);
        el.textContent = text
          .split("")
          .map((ch, i) => (ch === " " || i < revealed ? ch : CHARS[(i * 7 + frame * 3) % CHARS.length]))
          .join("");
        if (frame >= total) {
          window.clearInterval(timer);
          el.textContent = text;
        }
      }, 35);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        run();
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [text]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text}
    </span>
  );
}
