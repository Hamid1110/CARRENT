import type { Car } from "@/lib/types";
import { carScores } from "@/lib/scores";
import Reveal from "./Reveal";

interface PerformanceGaugesProps {
  car: Car;
}

/** The four dials, using the shared scores from lib/scores.ts. */
function scores(car: Car) {
  const s = carScores(car);
  return [
    { label: "Speed", value: s.speed },
    { label: "Comfort", value: s.comfort },
    { label: "Economy", value: s.economy },
    { label: "Space", value: s.space },
  ];
}

/**
 * Speedometer-style dials. The arc fills and the needle swings up when the
 * block scrolls into view (the Reveal wrapper adds the "is-visible" class).
 */
export default function PerformanceGauges({ car }: PerformanceGaugesProps) {
  return (
    <Reveal>
      <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold">Performance</h2>
        <p className="text-sm text-ink/55">How this car compares with the rest of our fleet.</p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {scores(car).map((g) => (
            <figure key={g.label} className="text-center">
              <svg
                viewBox="0 0 120 70"
                className="mx-auto w-full max-w-[150px]"
                role="img"
                aria-label={`${g.label}: ${g.value} out of 100`}
              >
                <defs>
                  <linearGradient id={`gauge-${g.label}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0f9b8e" />
                  </linearGradient>
                </defs>
                <path
                  d="M10 60 A50 50 0 0 1 110 60"
                  fill="none"
                  stroke="#e8eff4"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M10 60 A50 50 0 0 1 110 60"
                  fill="none"
                  stroke={`url(#gauge-${g.label})`}
                  strokeWidth="10"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  className="gauge-fill"
                  style={{ strokeDashoffset: 1 - g.value / 100 }}
                />
                <g
                  className="gauge-needle"
                  style={{ transform: `rotate(${-90 + (180 * g.value) / 100}deg)`, transformOrigin: "60px 60px" }}
                >
                  <line x1="60" y1="60" x2="60" y2="20" stroke="#0f1e33" strokeWidth="3" strokeLinecap="round" />
                </g>
                <circle cx="60" cy="60" r="6" fill="#0f1e33" />
              </svg>
              <figcaption className="-mt-1">
                <span className="block font-display text-xl font-extrabold">{g.value}</span>
                <span className="text-xs font-semibold tracking-[0.12em] text-ink/55 uppercase">{g.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
