"use client";

// Client Component: counts and "from" prices come from the store, so they stay
// correct when the admin adds, removes or re-prices cars.

import Link from "next/link";
import { ArrowRight, CarFront, Gem, Mountain, Sparkles, Truck, Wallet, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CAR_TYPES } from "@/lib/constants";
import type { CarType } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import { useRentalStore } from "./providers/RentalStore";
import Reveal from "./Reveal";

const typeIcons: Record<CarType, LucideIcon> = {
  Economy: Wallet,
  Sedan: CarFront,
  SUV: Mountain,
  Luxury: Gem,
  Sports: Zap,
  Electric: Sparkles,
  Pickup: Truck,
};

export default function TypeGrid() {
  const { cars } = useRentalStore();

  return (
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-7">
      {CAR_TYPES.map((type, i) => {
        const ofType = cars.filter((c) => c.type === type);
        if (ofType.length === 0) return null;
        const from = Math.min(...ofType.map(discountedRate));
        const Icon = typeIcons[type];
        return (
          <Reveal key={type} delay={i * 60} className="w-32 shrink-0 snap-start sm:w-auto">
            {/* Flip card: hover (or keyboard focus) turns it over in 3D */}
            <Link href={`/cars?type=${type}`} className="flip-card block h-36 rounded-2xl" aria-label={`${type} cars`}>
              <div className="flip-card-inner">
                <div className="flip-face flex flex-col items-center justify-center rounded-2xl border border-ink/10 bg-white p-4 text-center shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 shadow-sm">
                    <Icon className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-display font-extrabold">{type}</p>
                  <p className="text-xs text-ink/55">from {formatPKR(from)}</p>
                </div>
                <div className="flip-face flip-back flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-accent-soft to-brand-700 p-4 text-center text-white shadow-xl shadow-accent/30">
                  <Icon className="h-7 w-7" />
                  <p className="mt-2 font-display text-3xl font-extrabold">{ofType.length}</p>
                  <p className="text-xs text-white/80">{ofType.length === 1 ? "car" : "cars"} ready</p>
                  <p className="mt-2 flex items-center gap-1 text-sm font-semibold">
                    View <ArrowRight className="h-4 w-4" />
                  </p>
                </div>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
