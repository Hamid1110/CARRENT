"use client";

// Client Component: reads deals from the shared store, so a deal the admin adds,
// edits or switches off shows up (or disappears) straight away.

import { Tag } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import DealCard from "./DealCard";
import Reveal from "./Reveal";
import Tilt3D from "./Tilt3D";
import EmptyState from "./EmptyState";

interface DealsGridProps {
  /** Show only the first N active deals (home page uses 3). */
  limit?: number;
  /** Highlight the first card in dark. */
  featureFirst?: boolean;
}

export default function DealsGrid({ limit, featureFirst = false }: DealsGridProps) {
  const { deals } = useRentalStore();
  const active = deals.filter((d) => d.active);
  const shown = limit ? active.slice(0, limit) : active;

  if (shown.length === 0) {
    return <EmptyState icon={Tag} title="No deals right now" message="Check back soon for new discounts." />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {shown.map((deal, i) => (
        <Reveal key={deal.id} delay={(i % 2) * 120} className="h-full">
          <Tilt3D max={6} className="h-full rounded-3xl">
            <DealCard deal={deal} index={i} featured={featureFirst && i === 0} />
          </Tilt3D>
        </Reveal>
      ))}
    </div>
  );
}
