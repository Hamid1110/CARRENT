import Link from "next/link";
import { CarFront } from "lucide-react";

interface LogoProps {
  /** "light" for mist/white backgrounds, "dark" for the footer. */
  tone?: "light" | "dark";
}

export default function Logo({ tone = "light" }: LogoProps) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Safar Rent a Car home">
      <span className="cta-accent grid h-10 w-10 place-items-center rounded-xl transition-transform group-hover:scale-105">
        <CarFront className="logo-hop h-5 w-5" />
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-xl font-extrabold tracking-tight ${tone === "dark" ? "text-white" : "text-ink"}`}
        >
          Safar<span className="text-accent">.</span>
        </span>
        <span
          className={`block text-[0.6rem] font-semibold tracking-[0.2em] uppercase ${tone === "dark" ? "text-white/50" : "text-brand-700"}`}
        >
          Rent a Car
        </span>
      </span>
    </Link>
  );
}
