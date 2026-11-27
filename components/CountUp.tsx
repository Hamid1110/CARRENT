"use client";

// Client Component: animates a number from its old value to the new one
// using requestAnimationFrame (needs state + an effect).

import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  value: number;
  /** How the number is shown, e.g. adds "Rs" or "km". */
  format?: (n: number) => string;
  duration?: number;
  /** Start counting from this number on first show (default: no animation on first show). */
  from?: number;
}

export default function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString(),
  duration = 900,
  from,
}: CountUpProps) {
  const [shown, setShown] = useState(from ?? value);
  const fromRef = useRef(from ?? value);

  useEffect(() => {
    const startValue = fromRef.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out
      const current = startValue + (value - startValue) * eased;
      setShown(current);
      fromRef.current = current;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className="tabular-nums">{format(shown)}</span>;
}
