import type { ReactNode } from "react";

type Tone = "accent" | "hot" | "amber" | "dark" | "green" | "red" | "neutral" | "blue";

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

const tones: Record<Tone, string> = {
  accent: "bg-accent text-white",
  hot: "bg-hot text-white",
  amber: "bg-amber-100 text-amber-800",
  dark: "bg-ink text-white",
  green: "bg-emerald-100 text-emerald-800",
  red: "bg-red-100 text-red-700",
  neutral: "bg-cloud text-ink/75",
  blue: "bg-blue-100 text-blue-800",
};

export default function Badge({ children, tone = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
