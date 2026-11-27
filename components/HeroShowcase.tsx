"use client";

// Client Component: an auto-playing slideshow. It needs useState for the
// current slide, useEffect for the timer, and click/hover handlers.

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Car } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import CarImage from "./CarImage";

interface HeroShowcaseProps {
  cars: Car[];
  /** Milliseconds each car stays on screen. */
  interval?: number;
}

export default function HeroShowcase({ cars, interval = 4500 }: HeroShowcaseProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = cars.length;
  const current = count > 0 ? index % count : 0; // stays valid if the list gets shorter

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [paused, count, interval]);

  if (count === 0) return null;
  const car = cars[current];
  const go = (step: number) => setIndex((current + step + count) % count);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured cars"
    >
      {/* "Showroom" frame */}
      <div className="rounded-[2rem] bg-navy p-2.5 shadow-[0_40px_80px_-30px_rgb(10_21_38/0.6)] ring-1 ring-white/10">
        <div className="flex items-center justify-between px-3 pt-1 pb-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-hot/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent-soft/80" />
          </div>
          <p className="text-xs font-semibold tracking-[0.15em] text-white/50 uppercase">Safar Showroom</p>
          <p className="font-mono text-xs text-white/50">
            {String(current + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
          </p>
        </div>

        <div className="relative grid aspect-[16/11] overflow-hidden rounded-[1.4rem] bg-ink [perspective:1400px]">
          {/* All slides are stacked in one grid cell; only the current one is visible. */}
          {cars.map((c, i) => (
            <div
              key={c.id}
              aria-hidden={i !== current}
              className={`relative [grid-area:1/1] transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                i === current
                  ? "opacity-100 [transform:rotateY(0deg)_translateZ(0)_scale(1)]"
                  : i < current
                    ? "opacity-0 [transform:rotateY(40deg)_translateZ(-260px)_scale(0.9)]"
                    : "opacity-0 [transform:rotateY(-40deg)_translateZ(-260px)_scale(0.9)]"
              }`}
            >
              <CarImage src={c.image} alt={c.name} sizes="(max-width: 1024px) 100vw, 55vw" priority={i === 0} />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
          {/* showroom spotlight sweeping across the car */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="spotlight absolute inset-y-0 left-0 w-1/3" />
          </div>

          {car.discount > 0 && (
            <span className="absolute top-4 left-4 rounded-full bg-hot px-3 py-1.5 text-sm font-bold text-white shadow-lg">
              {car.discount}% OFF
            </span>
          )}

          {/* Text for the current car; key makes it re-animate on every change */}
          <div
            key={car.id}
            className="animate-rise absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-6"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] text-white/70 uppercase">{car.type}</p>
              <p className="font-display text-xl font-extrabold sm:text-3xl">{car.name}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-white/80">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {car.rating.toFixed(1)}
                <span className="text-white/40">·</span>
                <span className="font-semibold text-white">{formatPKR(discountedRate(car))}</span>/day
              </p>
            </div>
            <Link
              href={`/cars/${car.id}`}
              className="cta-accent inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold"
            >
              View <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous car"
                className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next car"
                className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Progress dots */}
      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Choose a car">
          {cars.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={c.name}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all duration-500 ${i === current ? "w-8 bg-accent" : "w-2 bg-ink/20 hover:bg-ink/40"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
