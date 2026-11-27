"use client";

// Client Component: the hero text and slideshow cars come from the shared store,
// so whatever the admin writes in "Site settings" or marks as featured shows here.
// It also tracks the mouse to move the floating shapes (parallax).

import { useEffect, useRef } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import Button from "./Button";
import HeroShowcase from "./HeroShowcase";
import Tilt3D from "./Tilt3D";
import CountUp from "./CountUp";
import RotatingWord from "./RotatingWord";
import Magnetic from "./Magnetic";

/** Floating shapes: position, look and how strongly each one follows the mouse (depth). */
const SHAPES = [
  {
    pos: "top-[22%] left-[46%] hidden lg:block",
    look: "h-14 w-14 rounded-2xl bg-gradient-to-br from-white to-brand-100 shadow-xl shadow-accent/20",
    depth: 40,
    delay: "0s",
  },
  {
    pos: "bottom-[10%] left-[3%]",
    look: "h-10 w-10 rounded-full bg-gradient-to-br from-accent-soft to-brand-700 opacity-70 shadow-lg",
    depth: 25,
    delay: "-2s",
  },
  {
    pos: "top-[14%] right-[4%]",
    look: "h-8 w-8 rotate-12 rounded-xl bg-gradient-to-br from-sky-200 to-sky-400 opacity-70 shadow-lg",
    depth: 55,
    delay: "-4s",
  },
  {
    pos: "bottom-[18%] left-[40%] hidden md:block",
    look: "h-6 w-6 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 opacity-80 shadow-md",
    depth: 70,
    delay: "-1s",
  },
  { pos: "top-[58%] left-[44%] hidden lg:block", look: "h-4 w-4 rounded-full bg-accent/50", depth: 90, delay: "-3s" },
];

export default function HeroSection() {
  const { settings, cars } = useRentalStore();
  const featured = cars.filter((c) => c.featured && c.available);
  // Fall back to the top-rated cars if the admin has not featured any.
  const showcase = featured.length > 0 ? featured : [...cars].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const cities = new Set(cars.map((c) => c.city)).size;
  const sectionRef = useRef<HTMLElement>(null);
  const cityList = Array.from(new Set(cars.map((c) => c.city)));

  // Scroll depth: store how far the hero has scrolled away (0 → 1) in a CSS variable.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const progress = Math.min(1, Math.max(0, window.scrollY / el.offsetHeight));
        el.style.setProperty("--sy", progress.toFixed(3));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Store the mouse position (-1 → 1) in CSS variables; the shapes read them.
  function handlePointerMove(e: PointerEvent<HTMLElement>) {
    const el = sectionRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", String(((e.clientX - rect.left) / rect.width) * 2 - 1));
    el.style.setProperty("--my", String(((e.clientY - rect.top) / rect.height) * 2 - 1));
  }

  const titleWords = settings.heroTitle.split(" ").filter(Boolean);
  const highlightWords = settings.heroHighlight.split(" ").filter(Boolean);

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative overflow-hidden bg-mist pt-36 pb-32 md:pt-40 lg:pb-40"
    >
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute top-1/4 right-[6%] h-[50vh] w-[42vw] rounded-full bg-accent/15 blur-[130px]" />
      <div className="pointer-events-none absolute -top-24 -left-24 h-[45vh] w-[38vw] rounded-full bg-sky-300/25 blur-[120px]" />

      {/* Moving 3D grid floor, like a road rushing under the cars */}
      <div
        className="floor-3d pointer-events-none absolute inset-x-0 bottom-0 h-40 overflow-hidden opacity-70"
        aria-hidden="true"
      >
        <div />
      </div>

      {/* Floating glossy shapes at different depths; deeper ones follow the mouse more */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {SHAPES.map((shape) => (
          <div
            key={shape.pos}
            className={`absolute transition-transform duration-700 ease-out ${shape.pos}`}
            style={{
              transform: `translate3d(calc(var(--mx, 0) * ${shape.depth}px), calc(var(--my, 0) * ${shape.depth}px), 0)`,
            }}
          >
            <span className={`animate-float block ${shape.look}`} style={{ animationDelay: shape.delay }} />
          </div>
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:px-8">
        <div
          className="max-lg:text-center"
          style={{ transform: "translate3d(0, calc(var(--sy, 0) * 90px), 0)", opacity: "calc(1 - var(--sy, 0) * 1.2)" }}
        >
          <div className="animate-rise">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-white/70 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {settings.heroEyebrow}
            </p>
            <h1 className="text-3d font-display text-[clamp(2.4rem,1.5rem+3.2vw,4.4rem)] leading-[1.03] font-extrabold tracking-[-0.035em]">
              {/* Each word flips up one after another */}
              {titleWords.map((word, i) => (
                <span key={`t-${i}`}>
                  <span className="word-3d" style={{ animationDelay: `${150 + i * 90}ms` } as CSSProperties}>
                    {word}
                  </span>{" "}
                </span>
              ))}
              {highlightWords.map((word, i) => (
                <span key={`h-${i}`}>
                  <span
                    className="word-3d"
                    style={{ animationDelay: `${150 + (titleWords.length + i) * 90}ms` } as CSSProperties}
                  >
                    <span className="text-shimmer">{word}</span>
                  </span>{" "}
                </span>
              ))}
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/70 max-lg:mx-auto">{settings.heroSubtitle}</p>
            {cityList.length > 0 && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm font-semibold shadow-sm backdrop-blur">
                <MapPin className="h-4 w-4 text-accent" /> Pickup today in
                <RotatingWord words={cityList} className="min-w-[6.5rem] text-brand-700" />
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">
              <Magnetic>
                <Button href="/cars" size="lg">
                  <Search className="h-5 w-5" /> Find a car
                </Button>
              </Magnetic>
              <Magnetic>
                <Button href="/road-trips" size="lg" variant="secondary">
                  Plan a road trip <ArrowRight className="h-5 w-5" />
                </Button>
              </Magnetic>
            </div>
            <dl className="mt-10 flex gap-8 max-lg:justify-center">
              {[
                { value: cars.length, suffix: "+", label: "Cars" },
                { value: cities, suffix: "", label: "Cities" },
                { value: 24, suffix: "/7", label: "Support" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-2xl font-extrabold">
                    <CountUp
                      value={stat.value}
                      from={0}
                      duration={1600}
                      format={(n) => `${Math.round(n)}${stat.suffix}`}
                    />
                  </dd>
                  <dt className="text-sm text-ink/55">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="[perspective:1400px]" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 40px), 0)" }}>
          <div
            className="origin-bottom"
            style={{ transform: "rotateX(calc(var(--sy, 0) * 18deg)) scale(calc(1 - var(--sy, 0) * 0.08))" }}
          >
            <div className="animate-rise relative [animation-delay:150ms]">
              {/* Glowing podium under the showroom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 left-1/2 h-40 w-[85%] -translate-x-1/2 [perspective:800px]"
              >
                <div className="podium-ring absolute inset-0 rounded-full border-[3px] border-dashed border-accent/40" />
                <div className="absolute inset-x-[8%] top-1/2 h-16 -translate-y-1/2 rounded-[50%] bg-accent/25 blur-2xl" />
              </div>
              <Tilt3D max={7} scale={1} glare={false}>
                <HeroShowcase cars={showcase} />
              </Tilt3D>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
