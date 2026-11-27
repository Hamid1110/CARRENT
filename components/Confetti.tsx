import type { CSSProperties } from "react";

interface ConfettiProps {
  pieces?: number;
}

const COLORS = ["#0f9b8e", "#19b7a6", "#38bdf8", "#fbbf24", "#e5484d", "#0a1526"];

/**
 * A burst of falling confetti, done with CSS only. Positions and colours are
 * worked out from the piece number (not random) so the component stays pure.
 */
export default function Confetti({ pieces = 36 }: ConfettiProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0 overflow-visible">
      {Array.from({ length: pieces }, (_, i) => {
        const style = {
          left: `${(i * 37) % 100}%`,
          background: COLORS[i % COLORS.length],
          animationDelay: `${(i % 9) * 70}ms`,
          "--drift": `${((i * 53) % 160) - 80}px`,
          "--spin": `${(i % 2 ? 1 : -1) * (360 + ((i * 41) % 360))}deg`,
        } as CSSProperties;
        return <span key={i} className="confetti-piece" style={style} />;
      })}
    </div>
  );
}
