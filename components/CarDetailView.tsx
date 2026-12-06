import Link from "next/link";
import { CalendarRange, Swords, Check, Fuel, Gauge, MapPin, Settings2, Star, Users } from "lucide-react";
import type { Car, Review } from "@/lib/types";
import Badge from "./Badge";
import BookingForm from "./BookingForm";
import CarCard from "./CarCard";
import CarGallery from "./CarGallery";
import EngineStart from "./EngineStart";
import FavouriteButton from "./FavouriteButton";
import PageHero from "./PageHero";
import PerformanceGauges from "./PerformanceGauges";
import ReviewForm from "./ReviewForm";

interface CarDetailViewProps {
  car: Car;
  /** A few cars of the same type, shown at the bottom. */
  similar: Car[];
  reviews: Review[];
  /** Logged in? Then the review form is shown; otherwise a link to log in. */
  loggedIn: boolean;
  /** The current user's own review, to pre-fill the form. */
  myReview?: Review;
}

/** Full detail layout for one car: gallery, specs, description, features and booking form. */
export default function CarDetailView({ car, similar, reviews, loggedIn, myReview }: CarDetailViewProps) {
  const specs = [
    { icon: Users, label: "Seats", value: `${car.seats} people` },
    { icon: Settings2, label: "Gearbox", value: car.transmission },
    { icon: Fuel, label: "Fuel", value: car.fuel },
    { icon: CalendarRange, label: "Model year", value: String(car.year) },
    { icon: MapPin, label: "Location", value: car.city },
    { icon: Gauge, label: "Trips done", value: String(car.trips) },
  ];

  return (
    <>
      <PageHero
        eyebrow={`${car.type} · ${car.brand}`}
        title={car.name}
        crumbs={[{ href: "/", label: "Home" }, { href: "/cars", label: "Cars" }, { label: car.name }]}
      >
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 font-semibold">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            {car.rating.toFixed(1)}
            <span className="font-normal text-ink/55">({car.trips} trips)</span>
          </span>
          {car.discount > 0 && <Badge tone="hot">{car.discount}% OFF today</Badge>}
          {!car.available && <Badge tone="red">Booked out</Badge>}
          <FavouriteButton carId={car.id} carName={car.name} variant="full" />
          <Link
            href={`/compare?a=${car.id}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold transition-colors hover:border-accent"
          >
            <Swords className="h-4 w-4 text-hot" /> Compare
          </Link>
        </div>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:px-8">
        <div className="min-w-0">
          <EngineStart fuel={car.fuel}>
            <CarGallery name={car.name} cover={car.image} images={car.gallery} />
          </EngineStart>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {specs.map((spec) => (
              <div key={spec.label} className="rounded-2xl border border-ink/10 bg-white p-4">
                <spec.icon className="h-5 w-5 text-brand-600" />
                <p className="mt-2 text-xs text-ink/55">{spec.label}</p>
                <p className="font-semibold">{spec.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <PerformanceGauges car={car} />
          </div>

          <div className="mt-10">
            <h2 className="font-display text-2xl font-extrabold">About this car</h2>
            {/* whitespace-pre-line keeps the line breaks the admin typed */}
            <p className="mt-3 text-lg leading-relaxed whitespace-pre-line text-ink/70">{car.description}</p>
          </div>

          {car.features.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-2xl font-extrabold">Features</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {car.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                      <Check className="h-4 w-4" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 rounded-3xl bg-navy p-6 text-white">
            <h2 className="font-display text-xl font-extrabold">What&apos;s included</h2>
            <ul className="mt-3 grid gap-2 text-sm text-white/75 sm:grid-cols-2">
              <li>✓ 250 km free per day</li>
              <li>✓ 24/7 roadside help</li>
              <li>✓ Free cancellation up to 24h before</li>
              <li>✓ Car cleaned and checked before pickup</li>
            </ul>
          </div>

          <div className="mt-10" id="reviews">
            <h2 className="font-display text-2xl font-extrabold">
              Reviews <span className="text-ink/45">({reviews.length})</span>
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-ink/60">No reviews yet. Be the first to share your trip.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {reviews.map((r) => (
                  <li key={r.id} className="rounded-2xl border border-ink/10 bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{r.userName}</p>
                      <p className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-ink/20"}`} />
                        ))}
                      </p>
                    </div>
                    <p className="mt-2 text-ink/70">{r.text}</p>
                    <p className="mt-1 text-xs text-ink/45">{r.createdAt.slice(0, 10)}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5">
              {loggedIn ? (
                <ReviewForm carId={car.id} existing={myReview} />
              ) : (
                <p className="rounded-2xl bg-mist p-4 text-sm text-ink/70">
                  <Link href={`/login?callbackUrl=/cars/${car.id}`} className="font-semibold text-brand-700 hover:underline">
                    Log in
                  </Link>{" "}
                  to write a review.
                </p>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start" aria-label="Book this car">
          <BookingForm car={car} />
        </aside>
      </section>

      {similar.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 font-display text-2xl font-extrabold">Similar {car.type} cars</h2>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {similar.map((c, i) => (
                <CarCard key={c.id} car={c} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
