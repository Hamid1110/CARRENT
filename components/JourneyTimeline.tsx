"use client";

// Client Component: a vertical road with milestones. A scroll listener works out
// how far through the section you are, and a little car drives down the road to
// match. Position is written to a CSS variable, so nothing re-renders.

import { useEffect, useRef } from "react";

interface Milestone {
  year: string;
  title: string;
  text: string;
}

interface JourneyTimelineProps {
  milestones: Milestone[];
}

export default function JourneyTimeline({ milestones }: JourneyTimelineProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const middle = window.innerHeight * 0.55;
        const progress = Math.min(1, Math.max(0, (middle - rect.top) / rect.height));
        el.style.setProperty("--p", progress.toFixed(3));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} className="relative mx-auto max-w-3xl">
      {/* the road */}
      <div className="absolute top-0 bottom-0 left-6 w-3 -translate-x-1/2 rounded-full bg-ink/90 sm:left-1/2">
        <div className="absolute inset-y-2 left-1/2 w-0.5 -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,white_0_10px,transparent_10px_20px)] opacity-60" />
        {/* the part already driven glows teal */}
        <div
          className="absolute inset-x-0 top-0 origin-top rounded-full bg-accent"
          style={{ height: "calc(var(--p, 0) * 100%)" }}
        />
      </div>
      {/* the car */}
      <div
        className="absolute left-6 z-10 -translate-x-1/2 -translate-y-1/2 sm:left-1/2"
        style={{ top: "calc(var(--p, 0) * 100%)" }}
        aria-hidden="true"
      >
        <svg width="34" height="54" viewBox="0 0 34 54" className="drop-shadow-lg">
          <rect x="3" y="2" width="28" height="50" rx="10" fill="#19b7a6" />
          <rect x="7" y="12" width="20" height="10" rx="3" fill="#cfeff0" />
          <rect x="7" y="34" width="20" height="8" rx="3" fill="#cfeff0" opacity="0.7" />
          <circle cx="9" cy="4" r="2" fill="#fde68a" />
          <circle cx="25" cy="4" r="2" fill="#fde68a" />
        </svg>
      </div>

      <ol className="space-y-12 py-6">
        {milestones.map((m, i) => (
          <li
            key={m.year}
            className={`relative pl-16 sm:w-1/2 sm:pl-0 ${i % 2 ? "sm:ml-auto sm:pl-14" : "sm:pr-14 sm:text-right"}`}
          >
            <span
              className={`absolute top-1 left-6 h-4 w-4 -translate-x-1/2 rounded-full border-4 border-white bg-accent shadow sm:translate-x-0 ${i % 2 ? "sm:-left-2" : "sm:left-auto sm:-right-2"}`}
            />
            <p className="font-display text-3xl font-extrabold text-accent">{m.year}</p>
            <h3 className="font-display text-lg font-extrabold">{m.title}</h3>
            <p className="mt-1 text-ink/65">{m.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
