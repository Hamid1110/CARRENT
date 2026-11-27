"use client";

// Client Component: shows bookings made in this browser (React state) and lets
// the customer cancel a pending booking with a button click.

import Link from "next/link";
import { CalendarDays, KeyRound, MapPin, ReceiptText } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import { formatPKR } from "@/lib/pricing";
import BookingStatusBadge from "./BookingStatusBadge";
import BookingProgress from "./BookingProgress";
import DigitalKey from "./DigitalKey";
import Modal from "./Modal";
import { useState } from "react";
import type { Booking } from "@/lib/types";
import CarImage from "./CarImage";
import EmptyState from "./EmptyState";
import Button from "./Button";

export default function MyBookings() {
  const { bookings, setBookingStatus, ready } = useRentalStore();
  const [keyFor, setKeyFor] = useState<Booking | null>(null);

  if (!ready) return <div className="h-48 animate-pulse rounded-3xl bg-cloud" />;

  if (bookings.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No bookings yet"
        message="When you book a car, your booking summary will show up here."
        action={<Button href="/cars">Find a car</Button>}
      />
    );
  }

  const active = bookings.filter((b) => b.status !== "Cancelled");
  const totalSpend = active.reduce((sum, b) => sum + b.total, 0);
  const totalDays = active.reduce((sum, b) => sum + b.days, 0);

  return (
    <div>
      <dl className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <dt className="text-sm text-ink/55">Bookings</dt>
          <dd className="font-display text-2xl font-extrabold">{bookings.length}</dd>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <dt className="text-sm text-ink/55">Rental days</dt>
          <dd className="font-display text-2xl font-extrabold">{totalDays}</dd>
        </div>
        <div className="rounded-2xl bg-ink p-5 text-white">
          <dt className="text-sm text-white/60">Total (not cancelled)</dt>
          <dd className="font-display text-2xl font-extrabold">{formatPKR(totalSpend)}</dd>
        </div>
      </dl>

      <ul className="space-y-4">
        {bookings.map((b) => (
          <li
            key={b.id}
            className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-cloud sm:w-48">
              <CarImage src={b.carImage} alt={b.carName} sizes="(max-width: 640px) 100vw, 200px" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/cars/${b.carId}`} className="font-display text-lg font-extrabold hover:text-brand-700">
                  {b.carName}
                </Link>
                <BookingStatusBadge status={b.status} />
              </div>
              <p className="mt-1 font-mono text-xs text-ink/50">Ref {b.id}</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/70">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-brand-600" /> {b.pickupDate} → {b.returnDate} ({b.days}d)
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-600" /> {b.city}
                </span>
                {b.withDriver && <span>+ Driver</span>}
                {b.insurance && <span>+ Insurance</span>}
                {b.promoCode && <span className="font-mono text-emerald-700">{b.promoCode}</span>}
              </div>
              <BookingProgress status={b.status} />
            </div>
            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <p className="font-display text-xl font-extrabold">{formatPKR(b.total)}</p>
              <div className="flex gap-2">
                {b.status !== "Cancelled" && (
                  <Button size="sm" onClick={() => setKeyFor(b)}>
                    <KeyRound className="h-4 w-4" /> Key
                  </Button>
                )}
                {b.status === "Pending" && (
                  <Button variant="secondary" size="sm" onClick={() => setBookingStatus(b.id, "Cancelled")}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={keyFor !== null} title="Your digital key" onClose={() => setKeyFor(null)}>
        {keyFor && <DigitalKey booking={keyFor} />}
      </Modal>
    </div>
  );
}
