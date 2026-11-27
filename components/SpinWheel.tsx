"use client";

// Client Component: a prize wheel built from the active promo codes in the store.
// Clicking "Spin" picks a random slice and rotates the wheel (CSS transition)
// so that slice stops under the pointer, then reveals the code.

import { useState } from "react";
import { Gift } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import Button from "./Button";
import Confetti from "./Confetti";
import CopyCodeButton from "./CopyCodeButton";

const COLORS = ["#0f9b8e", "#0a1526", "#19b7a6", "#16324f", "#e5484d", "#115650"];
const SPIN_MS = 4200;

/** SVG path for one pie slice of the wheel (angles in degrees, 0 = top). */
function slicePath(start: number, end: number, r = 150): string {
  const toXY = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return `${160 + r * Math.cos(rad)} ${160 + r * Math.sin(rad)}`;
  };
  const large = end - start > 180 ? 1 : 0;
  return `M160 160 L${toXY(start)} A${r} ${r} 0 ${large} 1 ${toXY(end)} Z`;
}

export default function SpinWheel() {
  const { deals } = useRentalStore();
  const prizes = deals.filter((d) => d.active).slice(0, 6);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<number | null>(null);

  if (prizes.length < 2) return null;
  const slice = 360 / prizes.length;

  function spin() {
    if (spinning) return;
    const pick = Math.floor(Math.random() * prizes.length);
    // Land the middle of the chosen slice under the pointer at the top (0°).
    const target = 360 - (pick * slice + slice / 2);
    const current = ((rotation % 360) + 360) % 360;
    setRotation(rotation + 360 * 6 + ((target - current + 360) % 360));
    setWon(null);
    setSpinning(true);
    setTimeout(() => {
      setSpinning(false);
      setWon(pick);
    }, SPIN_MS);
  }

  const prize = won !== null ? prizes[won] : null;

  return (
    <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 md:grid-cols-[auto_1fr]">
      <div className="relative mx-auto w-[min(320px,80vw)]">
        {/* pointer */}
        <span className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[24px] border-x-transparent border-t-hot drop-shadow" />
        <svg
          viewBox="0 0 320 320"
          className="w-full drop-shadow-xl"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.15, 0.85, 0.25, 1)` : "none",
          }}
          role="img"
          aria-label="Prize wheel"
        >
          <circle cx="160" cy="160" r="158" fill="#e8eff4" />
          {prizes.map((d, i) => {
            const mid = i * slice + slice / 2;
            return (
              <g key={d.id}>
                <path
                  d={slicePath(i * slice, (i + 1) * slice)}
                  fill={COLORS[i % COLORS.length]}
                  stroke="#fff"
                  strokeWidth="3"
                />
                <text
                  x="160"
                  y="58"
                  textAnchor="middle"
                  transform={`rotate(${mid} 160 160)`}
                  className="fill-white font-display text-[22px] font-extrabold"
                >
                  {d.discountPercent}%
                </text>
                <text
                  x="160"
                  y="80"
                  textAnchor="middle"
                  transform={`rotate(${mid} 160 160)`}
                  className="fill-white/70 text-[10px] font-semibold"
                >
                  {d.code}
                </text>
              </g>
            );
          })}
          <circle cx="160" cy="160" r="30" fill="#fff" stroke="#0f9b8e" strokeWidth="4" />
        </svg>
        <span className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center text-accent">
          <Gift className="h-6 w-6" />
        </span>
      </div>

      <div className="relative text-center md:text-left">
        {prize && <Confetti pieces={30} />}
        <p className="text-xs font-semibold tracking-[0.15em] text-brand-700 uppercase">Feeling lucky?</p>
        <h3 className="mt-1 font-display text-3xl font-extrabold">Spin to win a discount</h3>
        {prize ? (
          <div key={prize.id} className="card-turn-in mt-4 rounded-2xl bg-brand-50 p-5">
            <p className="font-display text-2xl font-extrabold">You won {prize.discountPercent}% off! 🎉</p>
            <p className="mt-1 text-sm text-ink/65">
              {prize.title}: {prize.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <CopyCodeButton code={prize.code} />
              <Button variant="secondary" size="sm" onClick={spin}>
                Spin again
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-2 text-ink/65">Every slice is a real promo code you can use when booking.</p>
            <Button size="lg" className="mt-5" onClick={spin} disabled={spinning}>
              <Gift className="h-5 w-5" /> {spinning ? "Spinning…" : "Spin the wheel"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
