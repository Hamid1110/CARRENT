"use client";

// Client Component: the admin area needs React state for the active tab, open modals and
// toasts. The data comes from the database through the Server Component page (app/admin/page.tsx),
// and every change calls a Server Action that checks the ADMIN role again on the server.

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CarFront,
  LayoutDashboard,
  Mail,
  Map as MapIcon,
  Pencil,
  Plus,
  Settings,
  Star,
  Tag,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Booking, BookingStatus, Car, Deal, Role, SiteSettings, TripRoute } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import type { ActionResult } from "@/lib/action-result";
import { setBookingStatusAction } from "@/app/actions/bookings";
import { deleteCarAction, saveCarAction } from "@/app/actions/cars";
import {
  deleteDealAction,
  deleteMessageAction,
  deleteRouteAction,
  saveDealAction,
  saveRouteAction,
  saveSettingsAction,
  setUserRoleAction,
} from "@/app/actions/admin";
import Badge from "../Badge";
import BookingStatusBadge from "../BookingStatusBadge";
import Button from "../Button";
import CarImage from "../CarImage";
import EmptyState from "../EmptyState";
import SearchBar from "../SearchBar";
import SettingsPanel from "./SettingsPanel";
import RoutesPanel from "./RoutesPanel";
import StatCard from "../StatCard";
import CarFormModal from "./CarFormModal";
import DealFormModal from "./DealFormModal";

type Tab = "overview" | "cars" | "deals" | "routes" | "bookings" | "users" | "messages" | "settings";

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "cars", label: "Cars", icon: CarFront },
  { id: "deals", label: "Promo codes", icon: Tag },
  { id: "routes", label: "Road trips", icon: MapIcon },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "users", label: "Users", icon: Users },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "settings", label: "Site settings", icon: Settings },
];

const ROLES: Role[] = ["USER", "OWNER", "ADMIN"];

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  bookings: number;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface AdminDashboardProps {
  cars: Car[];
  deals: Deal[];
  bookings: Booking[];
  routes: TripRoute[];
  settings: SiteSettings;
  users: AdminUser[];
  messages: AdminMessage[];
  currentUserId: string;
}

const STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

/** Modal state: closed, or open for a new item (null) or an existing one. */
type ModalState<T> = { open: false } | { open: true; item: T | null };

export default function AdminDashboard({ cars, deals, bookings, routes, settings, users, messages, currentUserId }: AdminDashboardProps) {
  const [, startTransition] = useTransition();
  const [tab, setTab] = useState<Tab>("overview");
  const [carModal, setCarModal] = useState<ModalState<Car>>({ open: false });
  const [dealModal, setDealModal] = useState<ModalState<Deal>>({ open: false });
  const [carQuery, setCarQuery] = useState("");
  const [toast, setToast] = useState("");

  function notify(message: string) {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  }

  /** Runs a Server Action in the background and shows a toast with the result. */
  function run(action: () => Promise<ActionResult<unknown>>, success: string) {
    startTransition(async () => {
      const result = await action();
      notify(result.ok ? success : result.error);
    });
  }

  /** For the forms: returns the error text (shown in the form), or null when saved. */
  async function save(action: Promise<ActionResult<unknown>>, success: string): Promise<string | null> {
    const result = await action;
    if (!result.ok) return result.error;
    notify(success);
    return null;
  }

  const activeBookings = bookings.filter((b) => b.status !== "Cancelled");
  const revenue = activeBookings.reduce((sum, b) => sum + b.total, 0);
  const filteredCars = cars.filter((c) =>
    `${c.name} ${c.brand} ${c.city} ${c.type}`.toLowerCase().includes(carQuery.trim().toLowerCase()),
  );

  function handleDeleteCar(car: Car) {
    if (window.confirm(`Delete ${car.name}? This cannot be undone.`)) {
      run(() => deleteCarAction(car.id), `${car.name} deleted`);
    }
  }

  function handleDeleteDeal(deal: Deal) {
    if (window.confirm(`Delete the "${deal.title}" deal?`)) {
      run(() => deleteDealAction(deal.id), "Deal deleted");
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
        <Link
          href="/dashboard"
          className="mt-3 flex items-center gap-2.5 rounded-xl border-t border-white/10 px-3 py-2.5 text-sm text-white/55 hover:bg-white/5 hover:text-white"
        >
          <LayoutDashboard className="h-4 w-4" /> My dashboard
        </Link>
      </aside>

      <div className="min-w-0">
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
                        onClick={() =>
                          run(
                            () => saveCarAction(car.id, { featured: !car.featured }),
                            car.featured ? `${car.name} removed from home page` : `${car.name} added to home page`,
                          )
                        }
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
                        onClick={() => run(() => saveCarAction(car.id, { available: !car.available }), `${car.name} marked ${car.available ? "booked out" : "available"}`)}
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
                      <Button size="sm" variant="secondary" onClick={() => run(() => saveDealAction(deal.id, { active: !deal.active }), deal.active ? "Deal hidden" : "Deal shown")}>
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
                        <td className="px-3 py-3 font-mono text-xs">
                          <Link href={`/dashboard/bookings/${b.id}`} className="hover:text-brand-700 hover:underline">
                            {b.ref}
                          </Link>
                        </td>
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
                            aria-label={`Status for ${b.ref}`}
                            value={b.status}
                            onChange={(e) => {
                              const status = e.target.value as BookingStatus;
                              run(() => setBookingStatusAction(b.id, status), `Booking ${b.ref} marked ${status}`);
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
        {/* ---------- Users ---------- */}
        {tab === "users" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
            <h2 className="mb-1 font-display text-lg font-extrabold">Users</h2>
            <p className="mb-5 text-sm text-ink/60">Change a role to give someone owner or admin access. Passwords are never shown — they are stored as bcrypt hashes.</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-cloud text-xs text-ink/60 uppercase">
                  <tr>
                    <th className="rounded-l-xl px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">Email</th>
                    <th className="px-3 py-2.5">Joined</th>
                    <th className="px-3 py-2.5 text-right">Bookings</th>
                    <th className="rounded-r-xl px-3 py-2.5">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-ink/8">
                      <td className="px-3 py-3 font-semibold">{u.name}</td>
                      <td className="px-3 py-3">{u.email}</td>
                      <td className="px-3 py-3 text-xs">{u.createdAt.slice(0, 10)}</td>
                      <td className="px-3 py-3 text-right">{u.bookings}</td>
                      <td className="px-3 py-3">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          disabled={u.id === currentUserId}
                          onChange={(e) => {
                            const role = e.target.value as Role;
                            run(() => setUserRoleAction(u.id, role), `${u.name} is now ${role}`);
                          }}
                          className="h-9 rounded-lg border border-ink/15 bg-white px-2 text-sm disabled:opacity-60"
                        >
                          {ROLES.map((r) => (
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------- Messages ---------- */}
        {tab === "messages" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
            <h2 className="mb-5 font-display text-lg font-extrabold">Contact form messages</h2>
            {messages.length === 0 ? (
              <EmptyState icon={Mail} title="No messages" message="Messages sent from the Contact page appear here." />
            ) : (
              <ul className="space-y-3">
                {messages.map((m) => (
                  <li key={m.id} className="rounded-2xl border border-ink/8 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{m.subject}</p>
                        <p className="text-sm text-ink/55">
                          {m.name} · <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a> · {m.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.confirm("Delete this message?") && run(() => deleteMessageAction(m.id), "Message deleted")}
                        aria-label={`Delete message from ${m.name}`}
                        className="grid h-9 w-9 place-items-center rounded-xl text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm whitespace-pre-line text-ink/70">{m.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ---------- Road trips ---------- */}
        {tab === "routes" && (
          <RoutesPanel
            routes={routes}
            onSave={(route) => save(saveRouteAction(route.id || null, route), `${route.from} → ${route.to} saved`)}
            onDelete={(route) => {
              if (window.confirm(`Delete the ${route.from} → ${route.to} trip?`)) {
                run(() => deleteRouteAction(route.id), "Route deleted");
              }
            }}
          />
        )}

        {/* ---------- Site settings ---------- */}
        {tab === "settings" && (
          <SettingsPanel
            settings={settings}
            onSave={(next) => save(saveSettingsAction(next), "Site settings saved")}
          />
        )}
      </div>

      {carModal.open && (
        <CarFormModal
          open
          car={carModal.item}
          onClose={() => setCarModal({ open: false })}
          onSave={async (car) => {
            const problem = await save(saveCarAction(carModal.item?.id ?? null, car), carModal.item ? `${car.name} updated` : `${car.name} added to the fleet`);
            if (!problem) setCarModal({ open: false });
            return problem;
          }}
        />
      )}
      {dealModal.open && (
        <DealFormModal
          open
          deal={dealModal.item}
          existingCodes={deals.map((d) => d.code)}
          onClose={() => setDealModal({ open: false })}
          onSave={async (deal) => {
            const problem = await save(saveDealAction(dealModal.item?.id ?? null, deal), dealModal.item ? "Deal updated" : "Deal created");
            if (!problem) setDealModal({ open: false });
            return problem;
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
