"use client";

// Client Component: the road-trip planner. It keeps the chosen route, group size
// and number of days in useState, and recalculates the best cars on every change.

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Fuel,
  Map as MapIcon,
  Minus,
  Mountain,
  Plus,
  Route,
  Users,
} from "lucide-react";
import { formatPKR } from "@/lib/pricing";
import { PETROL_PRICE, quoteTrip, suggestedDays } from "@/lib/trip";
import { useRentalStore } from "./providers/RentalStore";
import Badge from "./Badge";
import CarImage from "./CarImage";
import CountUp from "./CountUp";
import EmptyState from "./EmptyState";
import RouteMap from "./RouteMap";
import Tilt3D from "./Tilt3D";

const MAX_DAYS = 14;
const MAX_TRAVELLERS = 8;

export default function TripPlanner() {
  const { routes, cars, deals } = useRentalStore();
  const [routeId, setRouteId] = useState(routes[0]?.id ?? "");
  const route = routes.find((r) => r.id === routeId) ?? routes[0];
  const [travellers, setTravellers] = useState(2);
  const [days, setDays] = useState(route ? suggestedDays(route) : 2);

  if (!route) {
    return (
      <EmptyState icon={MapIcon} title="No trips yet" message="Road trips added in the admin page will appear here." />
    );
  }

  const quotes = quoteTrip(cars, deals, route, days, travellers);
  const top = quotes.slice(0, 3);
  const comfiest = [...quotes].sort((a, b) => b.car.rating - a.car.rating)[0];
  const suggested = suggestedDays(route);

  function pickRoute(id: string) {
    setRouteId(id);
    const next = routes.find((r) => r.id === id);
    if (next) setDays(suggestedDays(next));
  }

  return (
    <div className="space-y-8">
      {/* Route picker */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Choose a trip"
      >
        {routes.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => pickRoute(r.id)}
            aria-pressed={r.id === route.id}
            className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
              r.id === route.id
                ? "bg-ink text-white shadow-lg shadow-ink/20"
                : "border border-ink/12 bg-white text-ink hover:-translate-y-0.5 hover:border-accent"
            }`}
          >
            {r.terrain === "Mountain" ? <Mountain className="h-4 w-4" /> : <Route className="h-4 w-4" />}
            {r.from} → {r.to}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Animated map */}
        <Tilt3D max={5} scale={1.01} className="rounded-3xl">
          <div className="relative h-full overflow-hidden rounded-3xl bg-navy p-4 text-white shadow-2xl shadow-ink/20 sm:p-6">
            <div className="bg-dots-dark pointer-events-none absolute inset-0" />
            <div className="relative flex items-center justify-between">
              <p className="text-xs font-semibold tracking-[0.15em] text-white/50 uppercase">Your route</p>
              <Badge tone="accent">{route.terrain}</Badge>
            </div>
            <div className="relative">
              <RouteMap
                key={route.id}
                id={route.id}
                from={route.from}
                to={route.to}
                terrain={route.terrain}
                hours={route.hours}
              />
            </div>
            <p key={`h-${route.id}`} className="animate-rise relative text-sm text-white/70">
              {route.highlight}
            </p>
            <dl className="relative mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-white/50">
                  <Route className="h-3.5 w-3.5" /> Round trip
                </dt>
                <dd className="font-display text-xl font-extrabold sm:text-2xl">
                  <CountUp value={route.distanceKm * 2} format={(n) => `${Math.round(n)} km`} />
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-white/50">
                  <Clock3 className="h-3.5 w-3.5" /> Each way
                </dt>
                <dd className="font-display text-xl font-extrabold sm:text-2xl">
                  <CountUp value={route.hours} format={(n) => `${n.toFixed(1)} h`} />
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-white/50">
                  <CalendarDays className="h-3.5 w-3.5" /> Best for
                </dt>
                <dd className="font-display text-xl font-extrabold sm:text-2xl">
                  <CountUp value={suggested} format={(n) => `${Math.round(n)} days`} />
                </dd>
              </div>
            </dl>
          </div>
        </Tilt3D>

        {/* Trip options */}
        <div className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl font-extrabold">Plan your trip</h2>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Users className="h-4 w-4 text-brand-600" /> Travellers
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                disabled={travellers <= 1}
                aria-label="Fewer travellers"
                className="grid h-11 w-11 place-items-center rounded-xl border border-ink/15 hover:bg-mist disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-display text-2xl font-extrabold" aria-live="polite">
                {travellers}
              </span>
              <button
                type="button"
                onClick={() => setTravellers((t) => Math.min(MAX_TRAVELLERS, t + 1))}
                disabled={travellers >= MAX_TRAVELLERS}
                aria-label="More travellers"
                className="grid h-11 w-11 place-items-center rounded-xl border border-ink/15 hover:bg-mist disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
              <span className="text-sm text-ink/55">{travellers === 1 ? "person" : "people"}</span>
            </div>
          </div>

          <div>
            <label htmlFor="trip-days" className="mb-2 flex items-center justify-between text-sm font-semibold">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand-600" /> Days
              </span>
              <span className="font-display text-lg font-extrabold">{days}</span>
            </label>
            <input
              id="trip-days"
              type="range"
              min={1}
              max={MAX_DAYS}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-accent"
            />
            {days !== suggested && (
              <button
                type="button"
                onClick={() => setDays(suggested)}
                className="mt-1 text-xs font-semibold text-brand-700 hover:underline"
              >
                Use suggested {suggested} days
              </button>
            )}
          </div>

          {quotes.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-accent-soft to-brand-700 p-5 text-white shadow-lg shadow-accent/20">
              <p className="text-xs font-semibold tracking-[0.15em] text-white/70 uppercase">Whole trip from</p>
              <p className="font-display text-3xl font-extrabold">
                <CountUp value={quotes[0].total} format={(n) => formatPKR(n)} />
              </p>
              <p className="mt-1 text-sm text-white/80">
                That&apos;s about{" "}
                <strong className="text-white">
                  <CountUp value={quotes[0].total / travellers} format={(n) => formatPKR(n)} />
                </strong>{" "}
                per person · {quotes.length} car{quotes.length > 1 ? "s" : ""} fit
              </p>
            </div>
          )}

          <div className="mt-auto rounded-2xl bg-mist p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <Fuel className="h-4 w-4 text-brand-600" /> How we estimate
            </p>
            <p className="mt-1 text-ink/60">
              Rental for {days} day{days > 1 ? "s" : ""} + fuel for {route.distanceKm * 2} km (petrol ≈ Rs{" "}
              {PETROL_PRICE}/L) − the best promo code for that car.
            </p>
          </div>
        </div>
      </div>

      {/* Recommended cars */}
      <div>
        <h2 className="mb-4 font-display text-2xl font-extrabold">
          Best cars for {route.from} → {route.to}
        </h2>
        {top.length === 0 ? (
          <EmptyState
            icon={MapIcon}
            title="No car fits this trip"
            message={`No available car has ${travellers} seats for ${route.terrain.toLowerCase()} roads. Try fewer travellers.`}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {top.map((q, i) => (
              <Tilt3D key={`${route.id}-${q.car.id}`} max={8} className="h-full rounded-3xl">
                <article
                  style={{ animationDelay: `${i * 120}ms` }}
                  className="animate-rise group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-2xl"
                >
                  <div className="relative aspect-[16/10] bg-cloud">
                    <CarImage
                      src={q.car.image}
                      alt={q.car.name}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {i === 0 && <Badge tone="accent">Best value</Badge>}
                      {q.car.id === comfiest?.car.id && <Badge tone="amber">Most comfortable</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-display text-lg font-extrabold">{q.car.name}</p>
                    <p className="text-sm text-ink/55">
                      {q.car.type} · {q.car.seats} seats · {q.car.fuel}
                    </p>
                    <dl className="mt-4 space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-ink/60">Rental ({days}d)</dt>
                        <dd>{formatPKR(q.rental)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-ink/60">Fuel estimate</dt>
                        <dd>{formatPKR(q.fuel)}</dd>
                      </div>
                      {q.promoCode && (
                        <div className="flex justify-between text-emerald-700">
                          <dt>
                            Code <span className="font-mono font-bold">{q.promoCode}</span>
                          </dt>
                          <dd>−{formatPKR(q.promoSavings)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-extrabold">
                        <dt>Trip total</dt>
                        <dd className="font-display text-brand-700">
                          <CountUp value={q.total} format={(n) => formatPKR(n)} />
                        </dd>
                      </div>
                    </dl>
                    <Link
                      href={`/cars/${q.car.id}`}
                      className="cta-accent mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"
                    >
                      Book this car <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Tilt3D>
            ))}
          </div>
        )}
        {quotes.length > 3 && (
          <p className="mt-4 text-sm text-ink/55">
            {quotes.length - 3} more car{quotes.length - 3 > 1 ? "s" : ""} fit this trip.{" "}
            <Link href="/cars" className="font-semibold text-brand-700 hover:underline">
              See all cars
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
