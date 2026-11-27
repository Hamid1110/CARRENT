"use client";

// Client Component: cycles through a list of words with a timer (useState +
// useEffect). Each new word flips in using the "word-3d" animation.

import { useEffect, useState } from "react";

interface RotatingWordProps {
  words: string[];
  interval?: number;
  className?: string;
}

export default function RotatingWord({ words, interval = 2200, className = "" }: RotatingWordProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  if (words.length === 0) return null;
  const word = words[index % words.length];

  return (
    <span className={`inline-block [perspective:400px] ${className}`} aria-live="polite">
      {/* key makes React re-create the span, so the flip animation plays again */}
      <span key={word} className="word-3d">
        {word}
      </span>
    </span>
  );
}
