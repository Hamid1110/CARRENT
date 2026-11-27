"use client";

// Client Component: the saved list lives in the shared store (React state), and
// the "Remove" / "Clear all" buttons need click handlers.

import { Heart, Trash2 } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import { discountedRate, formatPKR } from "@/lib/pricing";
import CarCard from "./CarCard";
import EmptyState from "./EmptyState";
import Button from "./Button";
import CarGridSkeleton from "./CarGridSkeleton";

export default function SavedCars() {
  const { favourites, getCar, toggleFavourite, ready } = useRentalStore();
  const saved = favourites.map(getCar).filter((c) => c !== undefined);

  if (!ready) return <CarGridSkeleton count={3} />;

  if (saved.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No saved cars yet"
        message="Tap the heart on any car to save it here and compare later."
        action={<Button href="/cars">Browse cars</Button>}
      />
    );
  }

  const cheapest = saved.reduce((min, c) => (discountedRate(c) < discountedRate(min) ? c : min));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white p-4">
        <p className="text-sm text-ink/70">
          <strong className="text-ink">{saved.length}</strong> saved · cheapest is the{" "}
          <strong className="text-ink">{cheapest.name}</strong> at {formatPKR(discountedRate(cheapest))}/day
        </p>
        <Button variant="ghost" size="sm" onClick={() => saved.forEach((c) => toggleFavourite(c.id))}>
          <Trash2 className="h-4 w-4" /> Clear all
        </Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((car) => (
          <div key={car.id} className="flex flex-col gap-2">
            <CarCard car={car} showFavourite={false} />
            <Button variant="secondary" size="sm" onClick={() => toggleFavourite(car.id)}>
              <Heart className="h-4 w-4 fill-accent text-accent" /> Remove from saved
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
