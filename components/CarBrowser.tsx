"use client";

// Client Component: search, filter and sort are driven by useState and change
// events, and the car list comes from the shared store so admin changes show up here.

import { useMemo, useState } from "react";
import { CarFront, SlidersHorizontal } from "lucide-react";
import { CAR_TYPES, CITIES } from "@/lib/constants";
import type { CarType, Transmission } from "@/lib/types";
import { discountedRate } from "@/lib/pricing";
import { useRentalStore } from "./providers/RentalStore";
import CarCard from "./CarCard";
import SearchBar from "./SearchBar";
import EmptyState from "./EmptyState";
import Button from "./Button";

type SortKey = "recommended" | "price-asc" | "price-desc" | "rating" | "newest" | "discount";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "discount", label: "Biggest discount" },
  { value: "newest", label: "Newest model" },
];

const priceOptions = [
  { value: 0, label: "Any price" },
  { value: 10000, label: "Up to Rs 10,000" },
  { value: 20000, label: "Up to Rs 20,000" },
  { value: 40000, label: "Up to Rs 40,000" },
];

interface CarBrowserProps {
  initialType?: CarType | "All";
  initialQuery?: string;
}

const selectClass =
  "h-12 w-full rounded-xl border border-ink/15 bg-white px-3 text-[0.95rem] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function CarBrowser({ initialType = "All", initialQuery = "" }: CarBrowserProps) {
  const { cars } = useRentalStore();
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState<CarType | "All">(initialType);
  const [transmission, setTransmission] = useState<Transmission | "All">("All");
  const [city, setCity] = useState("All");
  const [maxPrice, setMaxPrice] = useState(0);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("recommended");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = cars.filter((car) => {
      if (q && !`${car.name} ${car.brand} ${car.model} ${car.city}`.toLowerCase().includes(q)) return false;
      if (type !== "All" && car.type !== type) return false;
      if (transmission !== "All" && car.transmission !== transmission) return false;
      if (city !== "All" && car.city !== city) return false;
      if (maxPrice && discountedRate(car) > maxPrice) return false;
      if (availableOnly && !car.available) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => discountedRate(a) - discountedRate(b));
        break;
      case "price-desc":
        sorted.sort((a, b) => discountedRate(b) - discountedRate(a));
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        sorted.sort((a, b) => b.discount - a.discount);
        break;
      case "newest":
        sorted.sort((a, b) => b.year - a.year);
        break;
      default:
        // Available cars first, then by number of trips.
        sorted.sort((a, b) => Number(b.available) - Number(a.available) || b.trips - a.trips);
    }
    return sorted;
  }, [cars, query, type, transmission, city, maxPrice, availableOnly, sort]);

  function clearFilters() {
    setQuery("");
    setType("All");
    setTransmission("All");
    setCity("All");
    setMaxPrice(0);
    setAvailableOnly(false);
    setSort("recommended");
  }

  const typeCount = (t: CarType | "All") => (t === "All" ? cars.length : cars.filter((c) => c.type === t).length);

  return (
    <div>
      {/* Type chips */}
      <div
        className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Car type"
      >
        {(["All", ...CAR_TYPES] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            aria-pressed={type === t}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              type === t ? "bg-ink text-white" : "border border-ink/12 bg-white text-ink hover:border-ink/30"
            }`}
          >
            {t === "All" ? "All cars" : t}
            <span className={`text-xs ${type === t ? "text-accent" : "text-ink/40"}`}>{typeCount(t)}</span>
          </button>
        ))}
      </div>

      {/* Search + filters */}
      <div className="rounded-3xl border border-ink/10 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="md:col-span-2 lg:col-span-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Search by name, brand or city" voice />
          </div>
          <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
            <option value="All">All cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Gearbox"
            value={transmission}
            onChange={(e) => setTransmission(e.target.value as Transmission | "All")}
            className={selectClass}
          >
            <option value="All">Any gearbox</option>
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
          </select>
          <select
            aria-label="Maximum price per day"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className={selectClass}
          >
            {priceOptions.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className={selectClass}
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4.5 w-4.5 accent-accent"
            />
            Show available cars only
          </label>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-ink/60" aria-live="polite">
              <SlidersHorizontal className="h-4 w-4" />
              <strong className="text-ink">{results.length}</strong> car{results.length === 1 ? "" : "s"} found
            </span>
            <button type="button" onClick={clearFilters} className="font-semibold text-brand-700 hover:underline">
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {results.length === 0 ? (
          <EmptyState
            icon={CarFront}
            title="No cars match your search"
            message="Try a different city, a higher price limit or another car type."
            action={
              <Button onClick={clearFilters} variant="dark">
                Clear all filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((car, i) => (
              <CarCard key={car.id} car={car} priority={i < 3} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
