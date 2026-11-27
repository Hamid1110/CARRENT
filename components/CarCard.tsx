import Link from "next/link";
import { Fuel, MapPin, Settings2, Star, Users } from "lucide-react";
import type { Car } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import Badge from "./Badge";
import CarImage from "./CarImage";
import FavouriteButton from "./FavouriteButton";
import Reveal from "./Reveal";
import Tilt3D from "./Tilt3D";

interface CarCardProps {
  car: Car;
  /** Load the photo eagerly (for the first cards on screen). */
  priority?: boolean;
  /** Hide the favourite heart, e.g. on the Saved page where it has its own remove button. */
  showFavourite?: boolean;
  /** Position in a grid, used to stagger the scroll-in animation. */
  index?: number;
}

export default function CarCard({ car, priority = false, showFavourite = true, index = 0 }: CarCardProps) {
  const rate = discountedRate(car);

  return (
    <Reveal delay={(index % 3) * 90} className="h-full">
      <Tilt3D className="h-full rounded-3xl">
        <Link
          href={`/cars/${car.id}`}
          className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-2xl hover:shadow-ink/15"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-cloud">
            <CarImage
              src={car.image}
              alt={`${car.name} ${car.year}`}
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              priority={priority}
              className="transition-transform duration-500 group-hover:scale-105"
            />
            <span className="ticket-shine pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="absolute top-3 left-3 flex gap-2">
              <Badge tone="dark">{car.type}</Badge>
              {car.discount > 0 && <Badge tone="hot">{car.discount}% OFF</Badge>}
            </div>
            {showFavourite && (
              <div className="absolute top-3 right-3">
                <FavouriteButton carId={car.id} carName={car.name} />
              </div>
            )}
            {!car.available && (
              <div className="absolute inset-0 grid place-items-center bg-ink/55">
                <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink">Booked out</span>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg leading-tight font-bold">{car.name}</h3>
                <p className="mt-0.5 text-sm text-ink/55">
                  {car.year} · {car.model}
                </p>
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {car.rating.toFixed(1)}
              </span>
            </div>

            <ul className="mt-4 mb-5 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-ink/70">
              <li className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-brand-600" /> {car.seats} seats
              </li>
              <li className="flex items-center gap-1.5">
                <Settings2 className="h-4 w-4 text-brand-600" /> {car.transmission}
              </li>
              <li className="flex items-center gap-1.5">
                <Fuel className="h-4 w-4 text-brand-600" /> {car.fuel}
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-600" /> {car.city}
              </li>
            </ul>

            <div className="mt-auto flex items-end justify-between border-t border-ink/10 pt-4">
              <div>
                {car.discount > 0 && <p className="text-sm text-ink/45 line-through">{formatPKR(car.pricePerDay)}</p>}
                <p className="font-display text-xl font-extrabold">
                  {formatPKR(rate)}
                  <span className="text-sm font-medium text-ink/55"> /day</span>
                </p>
              </div>
              <span className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-accent">
                View
              </span>
            </div>
          </div>
        </Link>
      </Tilt3D>
    </Reveal>
  );
}
