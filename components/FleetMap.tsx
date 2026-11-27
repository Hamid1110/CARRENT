"use client";

// Client Component: a stylized map of Pakistan with a glowing pin for every city
// we serve. Pin size and counts come from the shared store; hovering a city
// highlights it (useState) and clicking opens the cars in that city.

import Link from "next/link";
import { useState } from "react";
import { useRentalStore } from "./providers/RentalStore";

/** Turns longitude/latitude into a point in our 400 × 480 map box. */
const project = (lon: number, lat: number) => ({
  x: Math.round(((lon - 60.5) / 17) * 400),
  y: Math.round(((37.5 - lat) / 14) * 480),
});

/** Rough outline of Pakistan (simplified, for decoration only). */
const OUTLINE: [number, number][] = [
  [61.0, 25.1],
  [62.0, 25.5],
  [66.5, 25.4],
  [67.5, 23.8],
  [68.8, 23.9],
  [70.5, 24.3],
  [71.1, 24.4],
  [70.0, 25.7],
  [70.6, 27.7],
  [72.0, 28.0],
  [73.4, 29.9],
  [74.6, 31.1],
  [74.6, 32.5],
  [75.4, 32.8],
  [74.4, 34.6],
  [77.5, 35.5],
  [75.8, 36.9],
  [74.4, 37.0],
  [72.5, 36.8],
  [71.2, 36.0],
  [71.6, 35.2],
  [70.9, 34.0],
  [69.3, 33.9],
  [70.3, 33.0],
  [69.5, 31.6],
  [68.0, 31.5],
  [66.4, 30.0],
  [64.0, 29.4],
  [62.0, 29.4],
  [61.8, 28.6],
  [63.3, 27.2],
  [62.8, 26.6],
  [61.6, 26.0],
];

const CITY_COORDS: Record<string, [number, number]> = {
  Karachi: [67.0, 24.86],
  Lahore: [74.34, 31.55],
  Islamabad: [73.05, 33.68],
  Rawalpindi: [72.9, 33.45],
  Faisalabad: [73.08, 31.42],
  Multan: [71.47, 30.16],
};

/** Cities whose name is written on the left of the pin, so close labels don't overlap. */
const LEFT_LABELS = ["Rawalpindi", "Faisalabad"];

/** Routes drawn between cities, each with a little car travelling along it. */
const ROUTES: [string, string][] = [
  ["Karachi", "Multan"],
  ["Multan", "Lahore"],
  ["Lahore", "Islamabad"],
  ["Multan", "Faisalabad"],
  ["Faisalabad", "Islamabad"],
];

export default function FleetMap() {
  const { cars } = useRentalStore();
  const [active, setActive] = useState<string | null>(null);

  const outline = OUTLINE.map(([lon, lat]) => {
    const p = project(lon, lat);
    return `${p.x},${p.y}`;
  }).join(" ");

  const cities = Object.entries(CITY_COORDS).map(([name, [lon, lat]]) => ({
    name,
    ...project(lon, lat),
    count: cars.filter((c) => c.city === name && c.available).length,
  }));
  const point = (name: string) => cities.find((c) => c.name === name)!;
  const max = Math.max(1, ...cities.map((c) => c.count));
  const shown = cities.find((c) => c.name === active);

  return (
    <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-navy p-5 text-white sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="bg-dots-dark pointer-events-none absolute inset-0" />

      <svg
        viewBox="0 0 400 480"
        className="relative mx-auto w-full max-w-md"
        role="img"
        aria-label="Map of our pickup cities"
      >
        <defs>
          <radialGradient id="pin-glow">
            <stop offset="0%" stopColor="#19b7a6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#19b7a6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <polygon
          points={outline}
          fill="#13233a"
          stroke="#19b7a6"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeLinejoin="round"
          className="route-draw"
          pathLength={1}
        />

        {/* routes with travelling cars */}
        {ROUTES.map(([from, to], i) => {
          const a = point(from);
          const b = point(to);
          const id = `fleet-route-${i}`;
          const d = `M${a.x} ${a.y} Q ${(a.x + b.x) / 2 + 30} ${(a.y + b.y) / 2 - 20} ${b.x} ${b.y}`;
          return (
            <g key={id}>
              <path
                id={id}
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeDasharray="5 6"
                className="route-dash"
              />
              <circle r="4" fill="#fbbf24">
                <animateMotion dur={`${4 + i}s`} repeatCount="indefinite" rotate="auto">
                  <mpath href={`#${id}`} />
                </animateMotion>
              </circle>
            </g>
          );
        })}

        {/* city pins: bigger glow = more cars */}
        {cities.map((c) => {
          const r = 8 + (c.count / max) * 14;
          const isActive = active === c.name;
          return (
            <Link key={c.name} href={`/cars?q=${c.name}`} aria-label={`${c.count} cars in ${c.name}`}>
              <g
                onMouseEnter={() => setActive(c.name)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(c.name)}
                className="cursor-pointer"
              >
                <circle cx={c.x} cy={c.y} r={r * 2.2} fill="url(#pin-glow)">
                  <animate
                    attributeName="r"
                    values={`${r * 1.6};${r * 2.6};${r * 1.6}`}
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isActive ? 9 : 6}
                  fill={isActive ? "#fbbf24" : "#19b7a6"}
                  stroke="#fff"
                  strokeWidth="2.5"
                  className="transition-all"
                />
                <text
                  x={c.x + (LEFT_LABELS.includes(c.name) ? -12 : 12)}
                  y={c.y + (c.name === "Rawalpindi" ? 16 : 4)}
                  textAnchor={LEFT_LABELS.includes(c.name) ? "end" : "start"}
                  className={`font-display text-[13px] font-extrabold ${isActive ? "fill-amber-300" : "fill-white"}`}
                >
                  {c.name}
                </text>
              </g>
            </Link>
          );
        })}
      </svg>

      <div className="relative">
        <p className="text-xs font-semibold tracking-[0.15em] text-accent-soft uppercase">Live fleet</p>
        <p key={shown?.name ?? "all"} className="animate-rise mt-2 font-display text-4xl font-extrabold">
          {shown ? `${shown.count} cars` : `${cars.filter((c) => c.available).length} cars`}
        </p>
        <p className="text-white/60">
          {shown ? `ready in ${shown.name} right now` : `ready across ${cities.length} cities`}
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-2">
          {cities.map((c) => (
            <li key={c.name}>
              <Link
                href={`/cars?q=${c.name}`}
                onMouseEnter={() => setActive(c.name)}
                onMouseLeave={() => setActive(null)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${active === c.name ? "bg-accent text-white" : "bg-white/5 hover:bg-white/10"}`}
              >
                {c.name} <span className="font-bold">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-white/40">Tap a city to see its cars.</p>
      </div>
    </div>
  );
}
