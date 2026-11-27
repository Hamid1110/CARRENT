import type { Terrain } from "@/lib/types";

interface RouteMapProps {
  id: string;
  from: string;
  to: string;
  terrain: Terrain;
  hours: number;
}

/** Road shapes: mountain roads wiggle, motorways are smooth. */
const PATHS: Record<Terrain, string> = {
  Motorway: "M70 200 C 220 200, 360 90, 530 80",
  Highway: "M70 200 C 170 120, 260 230, 350 150 S 470 70, 530 80",
  Mountain: "M70 200 C 120 130, 190 230, 250 170 S 330 70, 390 140 S 480 60, 530 80",
};

/**
 * An animated SVG "map" of a road trip. The road draws itself, dashes move along
 * the centre line and a small car drives from start to finish (SVG animateMotion).
 * It has no state, so it can be a plain component; the parent re-mounts it with a
 * new `key` to replay the animation when the route changes.
 */
export default function RouteMap({ id, from, to, terrain, hours }: RouteMapProps) {
  const pathId = `road-${id}`;
  const d = PATHS[terrain];
  const duration = Math.min(9, Math.max(4, hours * 0.8)); // longer trips drive a bit slower

  return (
    <svg viewBox="0 0 600 270" className="h-auto w-full" role="img" aria-label={`Route from ${from} to ${to}`}>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f9b8e" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0a1526" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="600" height="270" fill={`url(#sky-${id})`} />

      {/* Scenery depends on the terrain */}
      {terrain === "Mountain" && (
        <g className="animate-rise">
          {[
            [40, 130, 70],
            [150, 120, 90],
            [300, 125, 80],
            [420, 110, 100],
            [530, 128, 70],
          ].map(([x, h, w]) => (
            <g key={x}>
              <polygon points={`${x - w},250 ${x},${250 - h} ${x + w},250`} fill="#16324f" opacity="0.7" />
              <polygon points={`${x - w * 0.22},${250 - h * 0.78} ${x},${250 - h} ${x + w * 0.22},${250 - h * 0.78}`} fill="#e6f4f1" />
            </g>
          ))}
        </g>
      )}
      {terrain === "Highway" && (
        <g className="animate-rise">
          {[60, 130, 210, 300, 380, 460, 560].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i % 2 ? 235 : 60})`}>
              <rect x="-2" y="0" width="4" height="14" fill="#5b4636" />
              <circle cx="0" cy="-6" r="12" fill="#14a393" opacity="0.8" />
            </g>
          ))}
        </g>
      )}
      {terrain === "Motorway" && (
        <g className="animate-rise" fill="#16324f" opacity="0.75">
          {[
            [430, 40, 50],
            [458, 22, 68],
            [490, 30, 58],
            [520, 18, 75],
            [552, 26, 52],
            [20, 24, 40],
            [48, 20, 55],
            [75, 26, 38],
          ].map(([x, w, h]) => (
            <rect key={x} x={x} y={250 - h} width={w} height={h} rx="3" />
          ))}
        </g>
      )}

      {/* Road: wide base that draws itself, then moving centre dashes */}
      <path d={d} fill="none" stroke="#0a1526" strokeOpacity="0.55" strokeWidth="18" strokeLinecap="round" pathLength={1} className="route-draw" />
      <path d={d} fill="none" stroke="#2c3e57" strokeWidth="14" strokeLinecap="round" pathLength={1} className="route-draw" />
      <path id={pathId} d={d} fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="10 12" className="route-dash" />

      {/* Start and end pins */}
      {[
        { x: 70, y: 200, label: from, anchor: "start" as const, dy: 34 },
        { x: 530, y: 80, label: to, anchor: "end" as const, dy: -22 },
      ].map((pin) => (
        <g key={pin.label}>
          <circle cx={pin.x} cy={pin.y} r="10" fill="#19b7a6" opacity="0.35">
            <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.45;0;0.45" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={pin.x} cy={pin.y} r="8" fill="#19b7a6" stroke="#fff" strokeWidth="3" />
          <text
            x={pin.x + (pin.anchor === "start" ? -10 : 10)}
            y={pin.y + pin.dy}
            textAnchor={pin.anchor}
            className="fill-white font-display text-[24px] font-extrabold"
          >
            {pin.label}
          </text>
        </g>
      ))}

      {/* The car that drives along the road */}
      <g>
        <g transform="translate(-18 -9)">
          <rect x="0" y="4" width="36" height="12" rx="5" fill="#e5484d" />
          <path d="M8 4 L13 -2 H25 L30 4 Z" fill="#ff8a8e" />
          <rect x="14" y="-0.5" width="5" height="4" rx="1" fill="#cfeff0" />
          <rect x="20" y="-0.5" width="5" height="4" rx="1" fill="#cfeff0" />
          <circle cx="9" cy="16" r="4" fill="#0a1526" />
          <circle cx="27" cy="16" r="4" fill="#0a1526" />
          <circle cx="35" cy="9" r="1.6" fill="#fde68a" />
        </g>
        <animateMotion dur={`${duration}s`} repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
          <mpath href={`#${pathId}`} />
        </animateMotion>
      </g>
    </svg>
  );
}
