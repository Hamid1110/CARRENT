"use client";

// Client Component: a "Start engine" button. It makes a revving sound with the
// browser's Web Audio API (no sound files needed), shakes the car photo and puffs
// out smoke. Electric cars get a futuristic whir instead of a roar.

import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Power } from "lucide-react";
import type { FuelType } from "@/lib/types";

interface EngineStartProps {
  fuel: FuelType;
  children: ReactNode;
}

const DURATION = 1800;

function playEngine(ctx: AudioContext, electric: boolean) {
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, now);
  out.gain.exponentialRampToValueAtTime(0.35, now + 0.08);
  out.gain.exponentialRampToValueAtTime(0.0001, now + DURATION / 1000);
  out.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = electric ? 2400 : 700;
  filter.connect(out);

  // Two slightly detuned oscillators sound thicker than one.
  for (const detune of [0, 7]) {
    const osc = ctx.createOscillator();
    osc.type = electric ? "sine" : "sawtooth";
    osc.detune.value = detune;
    const [low, high, idle] = electric ? [220, 880, 520] : [38, 115, 55];
    osc.frequency.setValueAtTime(low, now);
    osc.frequency.exponentialRampToValueAtTime(high, now + 0.6); // rev up
    osc.frequency.exponentialRampToValueAtTime(idle, now + 1.3); // settle to idle
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + DURATION / 1000);
  }
}

export default function EngineStart({ fuel, children }: EngineStartProps) {
  const [running, setRunning] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const electric = fuel === "Electric";

  function start() {
    if (running) return;
    try {
      ctxRef.current ??= new AudioContext();
      playEngine(ctxRef.current, electric);
    } catch {
      // No audio available: the animation still plays.
    }
    setRunning(true);
    setTimeout(() => setRunning(false), DURATION);
  }

  return (
    <div className="relative">
      <div className={running ? "engine-shake" : ""}>{children}</div>

      {/* smoke puffs (petrol cars only) */}
      {running && !electric && (
        <div aria-hidden="true" className="pointer-events-none absolute bottom-24 left-6 z-40">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="smoke-puff absolute h-10 w-10 rounded-full bg-ink/25 blur-sm"
              style={{ animationDelay: `${i * 0.18}s`, "--sx": `${-40 - i * 15}px` } as CSSProperties}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={start}
        aria-pressed={running}
        className={`absolute top-16 right-4 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold shadow-lg backdrop-blur transition-colors ${
          running ? "bg-hot text-white" : "bg-white/90 text-ink hover:bg-white"
        }`}
      >
        <Power className={`h-4 w-4 ${running ? "animate-pulse" : "text-hot"}`} />
        {running ? (electric ? "Whirring…" : "Vroom!") : "Start engine"}
      </button>
    </div>
  );
}
