import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import BookingActions from "@/components/dashboard/BookingActions";
import BookingProgress from "@/components/BookingProgress";
import BookingStatusBadge from "@/components/BookingStatusBadge";
import Button from "@/components/Button";
import CarImage from "@/components/CarImage";
import DigitalKey from "@/components/DigitalKey";
import { AppError } from "@/lib/errors";
import { toBooking } from "@/lib/mappers";
import { formatPKR } from "@/lib/pricing";
import { getBookingFor } from "@/lib/services/bookings";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Booking details" };

/**
 * Server Component with an ownership check: getBookingFor() only returns the booking
 * if it belongs to this user (or to a car they listed, or the user is an admin).
 * Changing the id in the URL to someone else's booking shows "403 not your booking".
 */
export default async function BookingDetailPage({ params }: PageProps<"/dashboard/bookings/[id]">) {
  const { id } = await params;
  const user = await requirePageUser(`/dashboard/bookings/${id}`);

  let record;
  try {
    record = await getBookingFor(user, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    if (error instanceof AppError && error.status === 403) {
      return (
        <div className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h2 className="mt-4 font-display text-2xl font-extrabold">403 · Not your booking</h2>
          <p className="mt-2 text-ink/70">You can only view bookings made from your own account.</p>
          <Button href="/dashboard/bookings" className="mt-6">
            Back to my bookings
          </Button>
        </div>
      );
    }
    throw error;
  }

  const booking = toBooking(record);
  const isCustomer = booking.userId === user.id;
  const isStaff = user.role === "ADMIN" || (user.role === "OWNER" && record.car.ownerId === user.id);

  return (
    <div>
      <Link href="/dashboard/bookings" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4" /> All bookings
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-ink/10 bg-white p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-cloud sm:w-56">
              <CarImage src={booking.carImage} alt={booking.carName} sizes="(max-width: 640px) 100vw, 230px" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/cars/${booking.carId}`} className="font-display text-2xl font-extrabold hover:text-brand-700">
                  {booking.carName}
                </Link>
                <BookingStatusBadge status={booking.status} />
              </div>
              <p className="mt-1 font-mono text-sm text-ink/55">Ref {booking.ref}</p>
              <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
                <li className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-600" /> {booking.pickupDate} → {booking.returnDate} ({booking.days} days)
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-600" /> Pickup in {booking.city}
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-brand-600" /> {booking.customerName} · {booking.phone}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-brand-600" /> {booking.email}
                </li>
              </ul>
            </div>
          </div>
          <BookingProgress status={booking.status} />
          <dl className="mt-6 space-y-2 rounded-2xl bg-mist p-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/60">Driver</dt>
              <dd>{booking.withDriver ? "Yes" : "No"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">Insurance</dt>
              <dd>{booking.insurance ? "Full cover" : "No"}</dd>
            </div>
            {booking.promoCode && (
              <div className="flex justify-between">
                <dt className="text-ink/60">Promo code</dt>
                <dd className="font-mono text-emerald-700">{booking.promoCode}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink/60">Booked on</dt>
              <dd>{booking.createdAt.slice(0, 10)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-extrabold">
              <dt>Total (pay at pickup)</dt>
              <dd className="text-brand-700">{formatPKR(booking.total)}</dd>
            </div>
          </dl>
          <BookingActions id={booking.id} status={booking.status} isCustomer={isCustomer} isStaff={isStaff} />
        </div>
        {booking.status !== "Cancelled" && (
          <div>
            <DigitalKey booking={booking} />
          </div>
        )}
      </div>
    </div>
  );
}
