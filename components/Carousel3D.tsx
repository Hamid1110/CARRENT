"use client";

// Client Component: a ring of car cards placed around a circle in 3D space.
// useState holds which car is at the front; a timer turns the ring, and
// buttons, dots and dragging turn it by hand.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Car } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import CarImage from "./CarImage";

interface Carousel3DProps {
  cars: Car[];
  interval?: number;
}

const CARD_WIDTH = 260;

/** How many steps to turn from one card to another, going the short way round. */
function shortestStep(from: number, to: number, count: number): number {
  let delta = to - from;
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

export default function Carousel3D({ cars, interval = 3500 }: Carousel3DProps) {
  const [turn, setTurn] = useState(0); // keeps counting up/down so the ring always spins the short way
  const [paused, setPaused] = useState(false);
  const drag = useRef<number | null>(null);
  const count = cars.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(() => setTurn((t) => t + 1), interval);
    return () => clearInterval(timer);
  }, [paused, count, interval]);

  if (count === 0) return null;

  const step = 360 / count;
  // Distance from the centre so the cards just touch around the circle.
  const radius = Math.round(CARD_WIDTH / 2 / Math.tan(Math.PI / Math.max(count, 3)) + 40);
  const front = ((turn % count) + count) % count;

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = e.clientX;
  }
  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    if (Math.abs(dx) > 60) {
      setTurn((t) => t + (dx < 0 ? 1 : -1));
      drag.current = e.clientX;
    }
  }

  return (
    <div
      className="relative overflow-hidden py-4 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        drag.current = null;
      }}
      aria-roledescription="carousel"
      aria-label="Popular cars"
    >
      {/* Stage */}
      <div
        className="relative mx-auto h-[400px] touch-pan-y [perspective:1400px] max-sm:scale-[0.78] max-sm:-my-10"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {/* glowing floor */}
        <div className="absolute bottom-4 left-1/2 h-24 w-[70%] -translate-x-1/2 rounded-[50%] bg-accent/20 blur-2xl" />

        <div
          className="absolute top-6 left-1/2 h-[340px] [transform-style:preserve-3d] transition-transform duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          style={{
            width: CARD_WIDTH,
            marginLeft: -CARD_WIDTH / 2,
            transform: `translateZ(${-radius}px) rotateY(${-turn * step}deg)`,
          }}
        >
          {cars.map((car, i) => {
            const isFront = i === front;
            return (
              <Link
                key={car.id}
                href={`/cars/${car.id}`}
                draggable={false}
                tabIndex={isFront ? 0 : -1}
                aria-hidden={!isFront}
                className={`absolute inset-0 flex flex-col overflow-hidden rounded-3xl border bg-white shadow-2xl transition-[opacity,filter,border-color] duration-700 [backface-visibility:hidden] ${
                  isFront ? "border-accent opacity-100 shadow-accent/25" : "border-ink/10 opacity-60 brightness-90"
                }`}
                style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              >
                <div className="relative h-44 shrink-0 bg-cloud">
                  <CarImage src={car.image} alt={car.name} sizes="260px" />
                  {car.discount > 0 && (
                    <span className="absolute top-3 left-3 rounded-full bg-hot px-2.5 py-1 text-xs font-bold text-white">
                      {car.discount}% OFF
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-semibold tracking-[0.15em] text-brand-700 uppercase">{car.type}</p>
                  <p className="font-display text-lg leading-tight font-extrabold">{car.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {car.rating.toFixed(1)} · {car.city}
                  </p>
                  <p className="mt-auto font-display text-xl font-extrabold">
                    {formatPKR(discountedRate(car))}
                    <span className="text-sm font-medium text-ink/55"> /day</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setTurn((t) => t - 1)}
            aria-label="Previous car"
            className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white shadow-sm transition-transform hover:-translate-x-0.5 hover:border-accent"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2" role="tablist" aria-label="Choose a car">
            {cars.map((car, i) => (
              <button
                key={car.id}
                type="button"
                role="tab"
                aria-selected={i === front}
                aria-label={car.name}
                onClick={() => setTurn((t) => t + shortestStep(front, i, count))}
                className={`h-2 rounded-full transition-all duration-500 ${i === front ? "w-8 bg-accent" : "w-2 bg-ink/20 hover:bg-ink/40"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setTurn((t) => t + 1)}
            aria-label="Next car"
            className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white shadow-sm transition-transform hover:translate-x-0.5 hover:border-accent"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
