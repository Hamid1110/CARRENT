"use client";

// Client Component: pick two cars, compare their stats side by side, then watch
// them drag race. useState holds the chosen cars and the race phase; timers run
// the 3-2-1 start lights and decide when the race is over.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flag, RotateCcw, Trophy } from "lucide-react";
import type { Car } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import { carScores } from "@/lib/scores";
import { useRentalStore } from "./providers/RentalStore";
import Button from "./Button";
import CarImage from "./CarImage";
import Confetti from "./Confetti";

interface CarCompareProps {
  initialA?: string;
  initialB?: string;
}

type Phase = "idle" | "countdown" | "racing" | "done";

interface Row {
  label: string;
  a: number;
  b: number;
  show: (n: number) => string;
  lowerIsBetter?: boolean;
}

/** Seconds to reach the finish line: faster cars (higher speed score) take less time. */
const raceTime = (car: Car) => 6 - (carScores(car).speed / 100) * 3.2;

const LANE_COLORS = ["#19b7a6", "#e5484d"];

function RaceCar({ color }: { color: string }) {
  return (
    <svg width="70" height="30" viewBox="0 0 64 28" aria-hidden="true">
      <rect x="2" y="10" width="58" height="12" rx="5" fill={color} />
      <path d="M14 10 L22 2 H42 L50 10 Z" fill={color} opacity="0.8" />
      <rect x="24" y="4" width="8" height="6" rx="1" fill="#cfeff0" />
      <rect x="34" y="4" width="8" height="6" rx="1" fill="#cfeff0" />
      <circle cx="16" cy="22" r="5" fill="#0a1526" stroke="#e8eff4" strokeWidth="2" />
      <circle cx="48" cy="22" r="5" fill="#0a1526" stroke="#e8eff4" strokeWidth="2" />
      <circle cx="59" cy="14" r="2" fill="#fde68a" />
    </svg>
  );
}

export default function CarCompare({ initialA, initialB }: CarCompareProps) {
  const { cars } = useRentalStore();
  const [aId, setAId] = useState(initialA ?? cars[0]?.id ?? "");
  const [bId, setBId] = useState(initialB ?? cars.find((c) => c.id !== (initialA ?? cars[0]?.id))?.id ?? "");
  const [phase, setPhase] = useState<Phase>("idle");
  const [lights, setLights] = useState(0); // how many start lights are on
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const a = cars.find((c) => c.id === aId) ?? cars[0];
  const b = cars.find((c) => c.id === bId) ?? cars[1];
  if (!a || !b) return <p className="text-ink/60">Add at least two cars to compare.</p>;

  const sa = carScores(a);
  const sb = carScores(b);
  const rows: Row[] = [
    { label: "Price per day", a: discountedRate(a), b: discountedRate(b), show: formatPKR, lowerIsBetter: true },
    { label: "Speed", a: sa.speed, b: sb.speed, show: String },
    { label: "Comfort", a: sa.comfort, b: sb.comfort, show: String },
    { label: "Fuel economy", a: sa.economy, b: sb.economy, show: String },
    { label: "Space", a: sa.space, b: sb.space, show: String },
    { label: "Seats", a: a.seats, b: b.seats, show: String },
    { label: "Rating", a: a.rating, b: b.rating, show: (n) => n.toFixed(1) },
  ];
  const wins = rows.reduce(
    (acc, r) => {
      if (r.a === r.b) return acc;
      const aWins = r.lowerIsBetter ? r.a < r.b : r.a > r.b;
      return aWins ? { ...acc, a: acc.a + 1 } : { ...acc, b: acc.b + 1 };
    },
    { a: 0, b: 0 },
  );

  const timeA = raceTime(a);
  const timeB = raceTime(b);
  const raceWinner = timeA === timeB ? (discountedRate(a) <= discountedRate(b) ? a : b) : timeA < timeB ? a : b;
  const racing = phase === "racing" || phase === "done";

  function resetRace() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("idle");
    setLights(0);
  }

  function startRace() {
    resetRace();
    setPhase("countdown");
    // Three start lights, then GO.
    [1, 2, 3].forEach((n) => timers.current.push(window.setTimeout(() => setLights(n), n * 600)));
    timers.current.push(window.setTimeout(() => setPhase("racing"), 2400));
    timers.current.push(window.setTimeout(() => setPhase("done"), 2400 + Math.max(timeA, timeB) * 1000 + 200));
  }

  function pick(side: "a" | "b", id: string) {
    resetRace();
    if (side === "a") setAId(id);
    else setBId(id);
  }

  const selectClass =
    "h-12 w-full rounded-xl border border-ink/15 bg-white px-3 font-semibold outline-none focus:border-accent focus:ring-4 focus:ring-accent/15";

  return (
    <div className="space-y-8">
      {/* Face-off */}
      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        {[
          { car: a, side: "a" as const, id: aId, color: LANE_COLORS[0], score: wins.a },
          { car: b, side: "b" as const, id: bId, color: LANE_COLORS[1], score: wins.b },
        ].map((x, i) => (
          <div
            key={x.side}
            className={`card-turn-in rounded-3xl border border-ink/10 bg-white p-4 shadow-sm ${i === 1 ? "md:order-3" : ""}`}
          >
            <select
              aria-label={`Car ${i + 1}`}
              value={x.id}
              onChange={(e) => pick(x.side, e.target.value)}
              className={selectClass}
            >
              {cars.map((c) => (
                <option key={c.id} value={c.id} disabled={c.id === (x.side === "a" ? bId : aId)}>
                  {c.name}
                </option>
              ))}
            </select>
            <div
              key={x.car.id}
              className="card-turn-in relative mt-4 aspect-[16/10] overflow-hidden rounded-2xl bg-cloud"
            >
              <CarImage src={x.car.image} alt={x.car.name} sizes="(max-width: 768px) 100vw, 40vw" />
              <span
                className="absolute top-3 left-3 h-3 w-3 rounded-full ring-4 ring-white"
                style={{ background: x.color }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="font-display text-lg font-extrabold">{x.car.name}</p>
                <p className="text-sm text-ink/55">
                  {x.car.type} · {x.car.year}
                </p>
              </div>
              <span className="rounded-xl bg-mist px-3 py-1.5 text-sm font-bold">
                {x.score} win{x.score === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        ))}
        <div className="vs-pulse mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-hot to-amber-400 font-display text-2xl font-extrabold text-white shadow-xl shadow-hot/30 md:order-2">
          VS
        </div>
      </div>

      {/* Stat bars */}
      <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
        <h2 className="font-display text-xl font-extrabold">Head to head</h2>
        <ul className="mt-4 space-y-4">
          {rows.map((r) => {
            const max = Math.max(r.a, r.b) || 1;
            const aWins = r.a !== r.b && (r.lowerIsBetter ? r.a < r.b : r.a > r.b);
            const bWins = r.a !== r.b && !aWins;
            return (
              <li
                key={`${r.label}-${a.id}-${b.id}`}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm"
              >
                <div className="flex items-center justify-end gap-2">
                  <span className={`font-semibold ${aWins ? "text-brand-700" : "text-ink/60"}`}>{r.show(r.a)}</span>
                  <div className="h-2.5 w-full max-w-[220px] overflow-hidden rounded-full bg-cloud">
                    <div
                      className="progress-fill ml-auto h-full rounded-full"
                      style={{
                        width: `${(r.a / max) * 100}%`,
                        background: aWins ? LANE_COLORS[0] : "#9fb0c0",
                        transformOrigin: "100% 50%",
                      }}
                    />
                  </div>
                </div>
                <span className="w-24 text-center text-xs font-bold tracking-wider text-ink/50 uppercase sm:w-32">
                  {r.label}
                </span>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-full max-w-[220px] overflow-hidden rounded-full bg-cloud">
                    <div
                      className="progress-fill h-full rounded-full"
                      style={{ width: `${(r.b / max) * 100}%`, background: bWins ? LANE_COLORS[1] : "#9fb0c0" }}
                    />
                  </div>
                  <span className={`font-semibold ${bWins ? "text-hot" : "text-ink/60"}`}>{r.show(r.b)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Drag race */}
      <div className="relative overflow-hidden rounded-3xl bg-navy p-5 text-white sm:p-6">
        <div className="bg-dots-dark pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Flag className="h-5 w-5 text-accent-soft" /> Drag race
            </h2>
            <p className="text-sm text-white/60">Just for fun: speed scores decide who wins.</p>
          </div>
          {/* start lights */}
          <div className="flex gap-2 rounded-2xl bg-black/40 p-2" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`h-6 w-6 rounded-full ${
                  racing
                    ? "light-on bg-emerald-400 shadow-[0_0_14px_#34d399]"
                    : lights >= n
                      ? "light-on bg-hot shadow-[0_0_14px_#e5484d]"
                      : "bg-white/15"
                }`}
              />
            ))}
          </div>
          {phase === "idle" || phase === "done" ? (
            <Button onClick={startRace}>
              {phase === "done" ? (
                <>
                  <RotateCcw className="h-4 w-4" /> Race again
                </>
              ) : (
                <>
                  <Flag className="h-4 w-4" /> Start race
                </>
              )}
            </Button>
          ) : (
            <span className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold" aria-live="polite">
              {phase === "countdown" ? (lights < 3 ? `${3 - lights}…` : "Ready…") : "GO!"}
            </span>
          )}
        </div>

        {/* track */}
        <div className="relative mt-5 space-y-3 rounded-2xl bg-[#13233a] p-3">
          <div
            className="absolute inset-y-0 right-10 w-4 bg-[repeating-conic-gradient(#fff_0_25%,#0a1526_0_50%)] bg-[length:8px_8px] opacity-80"
            aria-hidden="true"
          />
          {[
            { car: a, time: timeA, color: LANE_COLORS[0] },
            { car: b, time: timeB, color: LANE_COLORS[1] },
          ].map((lane) => (
            <div key={lane.color} className="relative h-12 rounded-xl border-y border-dashed border-white/15">
              <div
                className="absolute top-1/2 -translate-y-1/2"
                style={{
                  left: racing ? "calc(100% - 110px)" : "4px",
                  transition: racing ? `left ${lane.time}s cubic-bezier(0.5, 0, 0.6, 1)` : "none",
                }}
              >
                <div className={phase === "racing" ? "race-wobble" : ""}>
                  <RaceCar color={lane.color} />
                </div>
              </div>
              <span className="absolute top-1/2 left-24 -translate-y-1/2 truncate text-xs font-semibold text-white/40">
                {lane.car.name}
              </span>
            </div>
          ))}
        </div>

        {phase === "done" && (
          <div className="card-turn-in relative mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/10 p-4">
            <Confetti pieces={28} />
            <p className="flex items-center gap-2 font-display text-lg font-extrabold">
              <Trophy className="h-6 w-6 text-amber-400" /> {raceWinner.name} wins!
            </p>
            <Link
              href={`/cars/${raceWinner.id}`}
              className="cta-accent inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold"
            >
              Book the winner
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
