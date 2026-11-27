"use client";

// Client Component: shows a car using the latest data from the shared store, so
// photos, description, price and features edited in the admin page appear here.
// The server-rendered car (from mock data) is used until the store has loaded.

import { CarFront } from "lucide-react";
import type { Car } from "@/lib/types";
import { useRentalStore } from "./providers/RentalStore";
import CarDetailView from "./CarDetailView";
import EmptyState from "./EmptyState";
import Button from "./Button";

interface LiveCarDetailProps {
  id: string;
  /** The car from mock data, if it exists there. */
  initialCar?: Car;
}

export default function LiveCarDetail({ id, initialCar }: LiveCarDetailProps) {
  const { getCar, cars, ready } = useRentalStore();
  const car = ready ? getCar(id) : (initialCar ?? getCar(id));

  if (!car) {
    if (!ready) return <div className="mx-auto mt-40 h-96 max-w-7xl animate-pulse rounded-3xl bg-cloud" />;
    return (
      <div className="mx-auto max-w-3xl px-4 pt-40 pb-24">
        <EmptyState
          icon={CarFront}
          title="This car is no longer available"
          message="It may have been removed from our fleet. Have a look at our other cars."
          action={<Button href="/cars">Browse all cars</Button>}
        />
      </div>
    );
  }

  const similar = cars.filter((c) => c.type === car.type && c.id !== car.id).slice(0, 3);
  return <CarDetailView car={car} similar={similar} />;
}
