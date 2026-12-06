"use client";

// Client Component for car owners: add/edit/delete their own cars and confirm or complete
// bookings for them. Every button calls a Server Action that checks ownership on the server.

import { useState, useTransition } from "react";
import Link from "next/link";
import { CalendarCheck, CarFront, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import type { Booking, BookingStatus, Car } from "@/lib/types";
import { discountedRate, formatPKR } from "@/lib/pricing";
import type { ActionResult } from "@/lib/action-result";
import { deleteCarAction, saveCarAction } from "@/app/actions/cars";
import { setBookingStatusAction } from "@/app/actions/bookings";
import Badge from "../Badge";
import Button from "../Button";
import CarImage from "../CarImage";
import EmptyState from "../EmptyState";
import StatCard from "../StatCard";
import CarFormModal from "../admin/CarFormModal";

interface OwnerPanelProps {
  cars: Car[];
  bookings: Booking[];
}

const STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

export default function OwnerPanel({ cars, bookings }: OwnerPanelProps) {
  const [modal, setModal] = useState<{ open: false } | { open: true; car: Car | null }>({ open: false });
  const [toast, setToast] = useState("");
  const [, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult<unknown>>, success: string) {
    startTransition(async () => {
      const result = await action();
      setToast(result.ok ? success : result.error);
      setTimeout(() => setToast(""), 2500);
    });
  }

  const earned = bookings.filter((b) => b.status === "Confirmed" || b.status === "Completed").reduce((s, b) => s + b.total, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Cars listed" value={String(cars.length)} icon={CarFront} hint={`${cars.filter((c) => c.available).length} available`} />
        <StatCard label="Bookings" value={String(bookings.length)} icon={CalendarCheck} hint={`${bookings.filter((b) => b.status === "Pending").length} waiting for you`} />
        <StatCard label="Trips done" value={String(cars.reduce((s, c) => s + c.trips, 0))} icon={CarFront} />
        <StatCard label="Confirmed income" value={formatPKR(earned)} icon={Wallet} highlight />
      </div>

      <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold">My cars</h2>
          <Button onClick={() => setModal({ open: true, car: null })}>
            <Plus className="h-4 w-4" /> List a car
          </Button>
        </div>
        {cars.length === 0 ? (
          <EmptyState icon={CarFront} title="No cars yet" message="List your first car and customers can start booking it." />
        ) : (
          <ul className="space-y-3">
            {cars.map((car) => (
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
                    {!car.available && <Badge tone="red">Booked out</Badge>}
                  </div>
                  <p className="mt-0.5 text-sm text-ink/55">
                    {car.year} · {car.city} · {formatPKR(discountedRate(car))}/day · ★ {car.rating.toFixed(1)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => run(() => saveCarAction(car.id, { available: !car.available }), car.available ? "Marked booked out" : "Marked available")}>
                    {car.available ? "Pause" : "Make available"}
                  </Button>
                  <button type="button" onClick={() => setModal({ open: true, car })} aria-label={`Edit ${car.name}`} className="grid h-9 w-9 place-items-center rounded-xl border border-ink/12 hover:bg-mist">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => window.confirm(`Delete ${car.name}? Its bookings are deleted too.`) && run(() => deleteCarAction(car.id), `${car.name} deleted`)}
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

      <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
        <h2 className="mb-5 font-display text-lg font-extrabold">Bookings for my cars</h2>
        {bookings.length === 0 ? (
          <EmptyState icon={CalendarCheck} title="No bookings yet" message="When a customer books one of your cars it shows up here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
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
                      <Link href={`/dashboard/bookings/${b.id}`} className="hover:underline">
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
                      <span className="block text-ink/55">{b.days} days</span>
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

      {modal.open && (
        <CarFormModal
          open
          car={modal.car}
          canFeature={false}
          onClose={() => setModal({ open: false })}
          onSave={async (car) => {
            const result = await saveCarAction(modal.car?.id ?? null, car);
            if (!result.ok) return result.error;
            setModal({ open: false });
            setToast(modal.car ? `${car.name} updated` : `${car.name} is now listed`);
            setTimeout(() => setToast(""), 2500);
            return null;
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
