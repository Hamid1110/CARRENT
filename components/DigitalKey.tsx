"use client";

// Client Component: a "digital car key" card for a booking. Clicking it flips the
// card in 3D (useState) to show a QR-style code to scan at pickup.

import { useState } from "react";
import { CarFront, Nfc, RotateCw } from "lucide-react";
import type { Booking } from "@/lib/types";

interface DigitalKeyProps {
  booking: Booking;
}

const SIZE = 17;

/** Builds a QR-looking pattern from the booking reference (same ref → same pattern). */
function codePattern(ref: string): boolean[] {
  let seed = 0;
  for (const ch of ref) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < SIZE * SIZE; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    cells.push(((seed >>> 16) & 1) === 1);
  }
  return cells;
}

/** True for cells inside the three big corner squares of a QR code. */
function isFinder(x: number, y: number): boolean {
  const inBox = (bx: number, by: number) => x >= bx && x < bx + 5 && y >= by && y < by + 5;
  return inBox(0, 0) || inBox(SIZE - 5, 0) || inBox(0, SIZE - 5);
}

function finderOn(x: number, y: number): boolean {
  const lx = x % (SIZE - 5) === x ? x : x - (SIZE - 5);
  const ly = y % (SIZE - 5) === y ? y : y - (SIZE - 5);
  const edge = lx === 0 || lx === 4 || ly === 0 || ly === 4;
  const centre = lx === 2 && ly === 2;
  return edge || centre;
}

export default function DigitalKey({ booking }: DigitalKeyProps) {
  const [flipped, setFlipped] = useState(false);
  const cells = codePattern(booking.ref);

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-label={flipped ? "Show key front" : "Show pickup code"}
      className="group mx-auto block aspect-[1.6] w-full max-w-sm [perspective:1200px]"
    >
      <span
        className="relative block h-full w-full rounded-3xl transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] [transform-style:preserve-3d] group-hover:[transform:rotateX(4deg)_rotateY(-6deg)]"
        style={flipped ? { transform: "rotateY(180deg)" } : undefined}
      >
        {/* Front */}
        <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-[#12304a] to-brand-700 p-5 text-left text-white shadow-2xl shadow-ink/30 [backface-visibility:hidden]">
          <span className="ticket-shine absolute inset-0" />
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-display font-extrabold">
              <CarFront className="h-5 w-5" /> Safar key
            </span>
            <Nfc className="h-6 w-6 text-white/70" />
          </span>
          {/* chip */}
          <span className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-400 shadow-inner" />
          <span>
            <span className="block font-display text-xl font-extrabold">{booking.carName}</span>
            <span className="mt-1 flex items-center justify-between text-xs text-white/70">
              <span>
                {booking.pickupDate} → {booking.returnDate}
              </span>
              <span className="font-mono font-bold tracking-wider text-white">{booking.ref}</span>
            </span>
          </span>
        </span>

        {/* Back */}
        <span className="absolute inset-0 flex items-center gap-4 rounded-3xl bg-white p-5 text-left text-ink shadow-2xl shadow-ink/20 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span
            className="grid aspect-square h-full shrink-0 grid-cols-[repeat(17,1fr)] rounded-lg bg-white p-1 ring-1 ring-ink/10"
            aria-hidden="true"
          >
            {cells.map((on, i) => {
              const x = i % SIZE;
              const y = Math.floor(i / SIZE);
              const filled = isFinder(x, y) ? finderOn(x, y) : on;
              return <span key={i} className={filled ? "bg-ink" : ""} />;
            })}
          </span>
          <span>
            <span className="block text-xs font-bold tracking-[0.15em] text-brand-700 uppercase">Pickup code</span>
            <span className="block font-mono text-lg font-extrabold">{booking.ref}</span>
            <span className="mt-1 block text-xs text-ink/55">Show this at the counter to collect your car.</span>
          </span>
        </span>
      </span>
      <span className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-ink/50">
        <RotateCw className="h-3.5 w-3.5" /> Tap the key to flip
      </span>
    </button>
  );
}
