import Link from "next/link";
import { ArrowRight, CalendarClock, CarFront } from "lucide-react";
import type { Deal } from "@/lib/types";
import CopyCodeButton from "./CopyCodeButton";

interface DealCardProps {
  deal: Deal;
  /** Position in the list, shown as a small "No. 01" on the ticket. */
  index: number;
  /** The first ticket is printed in dark. */
  featured?: boolean;
}

/** A promo code designed like a boarding pass: details on the left, tear-off stub on the right. */
export default function DealCard({ deal, index, featured = false }: DealCardProps) {
  const number = String(index + 1).padStart(2, "0");
  const carsLink = deal.appliesTo === "All" ? "/cars" : `/cars?type=${deal.appliesTo}`;
  const validUntil = new Date(deal.validUntil).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const dark = featured;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl transition-all duration-300 h-full sm:flex-row ${
        dark ? "bg-navy text-white shadow-xl shadow-ink/20" : "border border-ink/10 bg-white shadow-sm hover:shadow-xl hover:shadow-ink/10"
      }`}
    >
      <div className="ticket-shine pointer-events-none absolute inset-0 z-10" />

      {/* Main part */}
      <div className="flex flex-1 flex-col p-6">
        <div className={`flex items-center justify-between text-xs font-semibold tracking-[0.15em] uppercase ${dark ? "text-white/45" : "text-ink/40"}`}>
          <span className="flex items-center gap-1.5">
            <CarFront className="h-4 w-4" /> Safar pass
          </span>
          <span>No. {number}</span>
        </div>
        <h3 className="mt-3 font-display text-xl font-extrabold tracking-tight">{deal.title}</h3>
        <p className={`mt-1.5 text-sm leading-relaxed ${dark ? "text-white/70" : "text-ink/65"}`}>{deal.description}</p>
        <dl className={`mt-4 grid grid-cols-3 gap-2 text-xs ${dark ? "text-white/55" : "text-ink/55"}`}>
          <div>
            <dt className="uppercase">Cars</dt>
            <dd className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>{deal.appliesTo === "All" ? "All" : deal.appliesTo}</dd>
          </div>
          <div>
            <dt className="uppercase">Min.</dt>
            <dd className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>
              {deal.minDays} day{deal.minDays > 1 ? "s" : ""}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 uppercase">
              <CalendarClock className="h-3 w-3" /> Until
            </dt>
            <dd className={`font-semibold ${dark ? "text-white" : "text-ink"}`}>{validUntil}</dd>
          </div>
        </dl>
        <Link
          href={carsLink}
          className={`relative z-20 mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold hover:underline ${dark ? "text-accent-soft" : "text-brand-700"}`}
        >
          Find a car <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Perforation: dashed line plus two half-circle "notches" */}
      <div className="relative h-0 sm:h-auto sm:w-0">
        <div className={`absolute inset-x-6 top-0 border-t-2 border-dashed sm:inset-x-auto sm:inset-y-6 sm:left-0 sm:border-t-0 sm:border-l-2 ${dark ? "border-white/20" : "border-ink/15"}`} />
        <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-mist sm:-top-3 sm:-left-3" />
        <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-mist sm:top-auto sm:-bottom-3 sm:-left-3" />
      </div>

      {/* Stub */}
      <div className={`flex flex-col items-center justify-center gap-3 p-6 text-center sm:w-44 ${dark ? "bg-white/5" : "bg-brand-50/60"}`}>
        <p className="font-display text-5xl leading-none font-extrabold tracking-tight">
          {deal.discountPercent}
          <span className="text-2xl">%</span>
        </p>
        <p className={`text-xs font-bold tracking-[0.2em] uppercase ${dark ? "text-white/50" : "text-ink/45"}`}>off</p>
        <div className="relative z-20">
          <CopyCodeButton code={deal.code} tone={dark ? "dark" : "light"} />
        </div>
      </div>
    </article>
  );
}
