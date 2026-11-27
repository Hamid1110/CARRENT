import type { ReactNode } from "react";
import Reveal from "./Reveal";
import ScrambleText from "./ScrambleText";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  action?: ReactNode;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  tone = "light",
  action,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal>
      <div
        className={`mb-10 flex flex-col gap-4 ${centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}
      >
        <div className={centered ? "max-w-2xl" : "max-w-2xl"}>
          <p
            className={`mb-3 text-sm font-semibold tracking-[0.14em] uppercase ${tone === "dark" ? "text-accent" : "text-brand-700"}`}
          >
            <ScrambleText text={eyebrow} />
          </p>
          <h2
            className={`font-display text-3xl leading-tight font-extrabold tracking-[-0.03em] sm:text-4xl ${tone === "dark" ? "text-white" : "text-ink"}`}
          >
            {title}
          </h2>
          {subtitle && (
            <p className={`mt-3 text-lg leading-relaxed ${tone === "dark" ? "text-white/65" : "text-ink/70"}`}>
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </div>
    </Reveal>
  );
}
