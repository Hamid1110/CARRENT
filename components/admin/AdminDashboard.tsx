"use client";

// Client Component: the whole admin area runs on React state — the active tab,
// login status, open modals — and edits the shared store with button clicks.

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CarFront,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  Star,
  TriangleAlert,
  Tag,
  Trash2,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BookingStatus, Car, Deal } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import { useRentalStore } from "../providers/RentalStore";
import Badge from "../Badge";
import BookingStatusBadge from "../BookingStatusBadge";
import Button from "../Button";
import CarImage from "../CarImage";
import EmptyState from "../EmptyState";
import SearchBar from "../SearchBar";
import SettingsPanel from "./SettingsPanel";
import RoutesPanel from "./RoutesPanel";
import StatCard from "../StatCard";
import AdminLogin from "./AdminLogin";
import CarFormModal from "./CarFormModal";
import DealFormModal from "./DealFormModal";

type Tab = "overview" | "cars" | "deals" | "routes" | "bookings" | "settings";

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "cars", label: "Cars", icon: CarFront },
  { id: "deals", label: "Promo codes", icon: Tag },
  { id: "routes", label: "Road trips", icon: MapIcon },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "settings", label: "Site settings", icon: Settings },
];

const STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

/** Modal state: closed, or open for a new item (null) or an existing one. */
type ModalState<T> = { open: false } | { open: true; item: T | null };

export default function AdminDashboard() {
  const store = useRentalStore();
  const { cars, deals, bookings } = store;

  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [carModal, setCarModal] = useState<ModalState<Car>>({ open: false });
  const [dealModal, setDealModal] = useState<ModalState<Deal>>({ open: false });
  const [carQuery, setCarQuery] = useState("");
  const [toast, setToast] = useState("");

  function notify(message: string) {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  }

  if (!loggedIn) return <AdminLogin onLogin={() => setLoggedIn(true)} />;

  const activeBookings = bookings.filter((b) => b.status !== "Cancelled");
  const revenue = activeBookings.reduce((sum, b) => sum + b.total, 0);
  const filteredCars = cars.filter((c) =>
    `${c.name} ${c.brand} ${c.city} ${c.type}`.toLowerCase().includes(carQuery.trim().toLowerCase()),
  );

  function handleDeleteCar(car: Car) {
    if (window.confirm(`Delete ${car.name}? This cannot be undone.`)) {
      store.deleteCar(car.id);
      notify(`${car.name} deleted`);
    }
  }

  function handleDeleteDeal(deal: Deal) {
    if (window.confirm(`Delete the "${deal.title}" deal?`)) {
      store.deleteDeal(deal.id);
      notify("Deal deleted");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
      {/* Sidebar */}
      <aside className="h-fit rounded-3xl bg-navy p-3 text-white lg:sticky lg:top-28">
        <p className="px-3 pt-2 pb-3 text-xs font-semibold tracking-[0.15em] text-accent uppercase">Admin panel</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                tab === t.id ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white"
              }`}
            >
              <t.icon className="h-4.5 w-4.5" />
              {t.label}
              {t.id === "bookings" && bookings.some((b) => b.status === "Pending") && (
                <span className="ml-auto h-2 w-2 rounded-full bg-accent" />
              )}
            </button>
          ))}
        </nav>
        <div className="mt-3 flex gap-1 border-t border-white/10 pt-3 lg:flex-col">
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset all cars, deals and bookings to the original demo data?")) {
                store.resetDemoData();
                notify("Demo data restored");
              }
            }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/55 hover:bg-white/5 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" /> Reset demo data
          </button>
          <button
            type="button"
            onClick={() => setLoggedIn(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-white/55 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        {store.storageFull && (
          <p role="alert" className="mb-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Browser storage is full, so the latest changes will be lost when you close the tab. Remove some uploaded photos.
          </p>
        )}

        {/* ---------- Overview ---------- */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <StatCard label="Cars in fleet" value={String(cars.length)} icon={CarFront} hint={`${cars.filter((c) => c.available).length} available`} />
              <StatCard label="Active deals" value={String(deals.filter((d) => d.active).length)} icon={Tag} />
              <StatCard label="Bookings" value={String(bookings.length)} icon={CalendarCheck} hint={`${bookings.filter((b) => b.status === "Pending").length} pending`} />
              <StatCard label="Booked revenue" value={formatPKR(revenue)} icon={Wallet} highlight />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-3xl border border-ink/10 bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold">Latest bookings</h2>
                  <button type="button" onClick={() => setTab("bookings")} className="text-sm font-semibold text-brand-700 hover:underline">
                    View all
                  </button>
                </div>
                {bookings.length === 0 ? (
                  <p className="rounded-2xl bg-mist p-6 text-center text-sm text-ink/60">
                    No bookings yet. Make one from any car page to see it here.
                  </p>
                ) : (
                  <ul className="divide-y divide-ink/8">
                    {bookings.slice(0, 5).map((b) => (
                      <li key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                        <span>
                          <span className="block font-semibold">{b.customerName}</span>
                          <span className="text-ink/55">
                            {b.carName} · {b.days}d
                          </span>
                        </span>
                        <span className="text-right">
                          <span className="block font-semibold">{formatPKR(b.total)}</span>
                          <BookingStatusBadge status={b.status} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-3xl border border-ink/10 bg-white p-5">
                <h2 className="mb-4 font-display text-lg font-extrabold">Cars by type</h2>
                <ul className="space-y-3">
                  {Array.from(new Set(cars.map((c) => c.type))).map((type) => {
                    const count = cars.filter((c) => c.type === type).length;
                    return (
                      <li key={type}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-medium">{type}</span>
                          <span className="text-ink/55">{count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-cloud">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${(count / cars.length) * 100}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ---------- Cars ---------- */}
        {tab === "cars" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <SearchBar value={carQuery} onChange={setCarQuery} placeholder="Search cars by name, city or type" />
              </div>
              <Button onClick={() => setCarModal({ open: true, item: null })}>
                <Plus className="h-4 w-4" /> Add car
              </Button>
            </div>

            {filteredCars.length === 0 ? (
              <EmptyState icon={CarFront} title="No cars found" message="Try another search or add a new car." />
            ) : (
              <ul className="space-y-3">
                {filteredCars.map((car) => (
                  <li key={car.id} className="flex flex-col gap-4 rounded-2xl border border-ink/8 p-3 sm:flex-row sm:items-center">
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-cloud sm:w-32">
                      <CarImage src={car.image} alt={car.name} sizes="(max-width: 640px) 100vw, 130px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/cars/${car.id}`} className="font-semibold hover:text-brand-700">
                          {car.name}
                        </Link>
                        <Badge>{car.type}</Badge>
                        {car.featured && <Badge tone="accent">Featured</Badge>}
                        {car.discount > 0 && <Badge tone="hot">{car.discount}% off</Badge>}
                      </div>
                      <p className="mt-0.5 text-sm text-ink/55">
                        {car.year} · {car.city} · {formatPKR(discountedRate(car))}/day
                        {car.discount > 0 && <span className="line-through"> {formatPKR(car.pricePerDay)}</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          store.saveCar({ ...car, featured: !car.featured });
                          notify(car.featured ? `${car.name} removed from home page` : `${car.name} added to home page`);
                        }}
                        aria-pressed={car.featured}
                        aria-label={`Feature ${car.name} on home page`}
                        title="Show on home page"
                        className={`grid h-9 w-9 place-items-center rounded-xl border ${car.featured ? "border-amber-300 bg-amber-50 text-amber-500" : "border-ink/12 text-ink/40 hover:bg-mist"}`}
                      >
                        <Star className={`h-4 w-4 ${car.featured ? "fill-amber-400" : ""}`} />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={car.available}
                        aria-label={`${car.name} available`}
                        onClick={() => store.saveCar({ ...car, available: !car.available })}
                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${car.available ? "bg-emerald-500" : "bg-ink/20"}`}
                      >
                        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${car.available ? "left-6" : "left-1"}`} />
                      </button>
                      <span className="w-20 text-xs font-semibold text-ink/60">{car.available ? "Available" : "Booked out"}</span>
                      <button
                        type="button"
                        onClick={() => setCarModal({ open: true, item: car })}
                        aria-label={`Edit ${car.name}`}
                        className="grid h-9 w-9 place-items-center rounded-xl border border-ink/12 hover:bg-mist"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCar(car)}
                        aria-label={`Delete ${car.name}`}
                        className="grid h-9 w-9 place-items-center rounded-xl border border-ink/12 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ---------- Deals ---------- */}
        {tab === "deals" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold">Deals & promo codes</h2>
              <Button onClick={() => setDealModal({ open: true, item: null })}>
                <Plus className="h-4 w-4" /> New deal
              </Button>
            </div>
            {deals.length === 0 ? (
              <EmptyState icon={Tag} title="No deals" message="Create a deal to show it on the home page." />
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {deals.map((deal) => (
                  <li key={deal.id} className={`rounded-2xl border p-4 ${deal.active ? "border-ink/10" : "border-dashed border-ink/20 opacity-60"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{deal.title}</p>
                        <p className="mt-0.5 font-mono text-sm text-brand-700">{deal.code}</p>
                      </div>
                      <span className="cta-accent rounded-xl px-2.5 py-1 font-display font-extrabold">-{deal.discountPercent}%</span>
                    </div>
                    <p className="mt-2 text-sm text-ink/60">
                      {deal.appliesTo === "All" ? "All cars" : deal.appliesTo} · min {deal.minDays}d · until {deal.validUntil}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => store.saveDeal({ ...deal, active: !deal.active })}>
                        {deal.active ? "Hide" : "Show"}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setDealModal({ open: true, item: deal })}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDeal(deal)}
                        aria-label={`Delete ${deal.title}`}
                        className="ml-auto grid h-9 w-9 place-items-center rounded-xl text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ---------- Bookings ---------- */}
        {tab === "bookings" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
            <h2 className="mb-5 font-display text-lg font-extrabold">All bookings</h2>
            {bookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No bookings yet"
                message="Open any car page and submit the booking form. It will appear here."
                action={<Button href="/cars">Go to cars</Button>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-cloud text-xs text-ink/60 uppercase">
                    <tr>
                      <th className="rounded-l-xl px-3 py-2.5">Ref</th>
                      <th className="px-3 py-2.5">Customer</th>
                      <th className="px-3 py-2.5">Car</th>
                      <th className="px-3 py-2.5">Dates</th>
                      <th className="px-3 py-2.5 text-right">Total</th>
                      <th className="rounded-r-xl px-3 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} className="border-b border-ink/8">
                        <td className="px-3 py-3 font-mono text-xs">{b.id}</td>
                        <td className="px-3 py-3">
                          <span className="block font-semibold">{b.customerName}</span>
                          <span className="text-xs text-ink/55">{b.phone}</span>
                        </td>
                        <td className="px-3 py-3">{b.carName}</td>
                        <td className="px-3 py-3 text-xs">
                          {b.pickupDate} → {b.returnDate}
                          <span className="block text-ink/55">
                            {b.days} days · {b.city}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold">{formatPKR(b.total)}</td>
                        <td className="px-3 py-3">
                          <select
                            aria-label={`Status for ${b.id}`}
                            value={b.status}
                            onChange={(e) => {
                              store.setBookingStatus(b.id, e.target.value as BookingStatus);
                              notify(`Booking ${b.id} marked ${e.target.value}`);
                            }}
                            className="h-9 rounded-lg border border-ink/15 bg-white px-2 text-sm"
                          >
                            {STATUSES.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {/* ---------- Road trips ---------- */}
        {tab === "routes" && (
          <RoutesPanel
            routes={store.routes}
            onSave={(route) => {
              store.saveRoute(route);
              notify(`${route.from} → ${route.to} saved`);
            }}
            onDelete={(route) => {
              if (window.confirm(`Delete the ${route.from} → ${route.to} trip?`)) {
                store.deleteRoute(route.id);
                notify("Route deleted");
              }
            }}
          />
        )}

        {/* ---------- Site settings ---------- */}
        {tab === "settings" && (
          <SettingsPanel
            settings={store.settings}
            onSave={(settings) => {
              store.saveSettings(settings);
              notify("Site settings saved");
            }}
          />
        )}
      </div>

      {carModal.open && (
        <CarFormModal
          open
          car={carModal.item}
          onClose={() => setCarModal({ open: false })}
          onSave={(car) => {
            store.saveCar(car);
            setCarModal({ open: false });
            notify(carModal.item ? `${car.name} updated` : `${car.name} added to the fleet`);
          }}
        />
      )}
      {dealModal.open && (
        <DealFormModal
          open
          deal={dealModal.item}
          existingCodes={deals.map((d) => d.code)}
          onClose={() => setDealModal({ open: false })}
          onSave={(deal) => {
            store.saveDeal(deal);
            setDealModal({ open: false });
            notify(dealModal.item ? "Deal updated" : "Deal created");
          }}
        />
      )}

      {toast && (
        <div role="status" className="animate-rise fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
