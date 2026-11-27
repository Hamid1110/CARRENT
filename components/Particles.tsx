import type { CSSProperties } from "react";

interface ParticlesProps {
  count?: number;
}

/**
 * Glowing dots that drift upward, for dark sections. CSS only; sizes, positions
 * and timings come from the dot's number so the output is always the same.
 */
export default function Particles({ count = 18 }: ParticlesProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const size = 6 + ((i * 7) % 14);
        const style = {
          left: `${(i * 61) % 100}%`,
          width: size,
          height: size,
          animationDelay: `${-((i * 1.3) % 8)}s`,
          "--d": `${6 + ((i * 3) % 7)}s`,
          "--o": 0.35 + ((i * 13) % 50) / 100,
        } as CSSProperties;
        return <span key={i} className="particle" style={style} />;
      })}
    </div>
  );
}
