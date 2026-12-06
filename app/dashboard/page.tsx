import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CarFront, Heart, Wallet } from "lucide-react";
import BookingStatusBadge from "@/components/BookingStatusBadge";
import Button from "@/components/Button";
import StatCard from "@/components/StatCard";
import { getUserData } from "@/lib/data";
import { formatPKR } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Overview" };

/** Server Component: reads this user's bookings and saved cars from the database. */
export default async function DashboardPage() {
  const user = await requirePageUser("/dashboard");
  const { bookings, favourites } = await getUserData(user);
  const listed = user.role === "OWNER" ? await prisma.car.count({ where: { ownerId: user.id } }) : 0;

  const active = bookings.filter((b) => b.status !== "Cancelled");
  const upcoming = bookings.filter((b) => (b.status === "Pending" || b.status === "Confirmed") && b.returnDate >= new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Bookings" value={String(bookings.length)} icon={CalendarCheck} hint={`${upcoming.length} upcoming`} />
        <StatCard label="Saved cars" value={String(favourites.length)} icon={Heart} />
        <StatCard label="Rental days" value={String(active.reduce((s, b) => s + b.days, 0))} icon={CarFront} />
        <StatCard label="Total spent" value={formatPKR(active.reduce((s, b) => s + b.total, 0))} icon={Wallet} highlight />
      </div>

      {user.role === "OWNER" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-navy p-6 text-white">
          <div>
            <p className="font-display text-xl font-extrabold">You have {listed} car{listed === 1 ? "" : "s"} listed</p>
            <p className="text-white/65">Add cars, update prices and confirm bookings from your owner panel.</p>
          </div>
          <Button href="/dashboard/owner">Open owner panel</Button>
        </div>
      )}

      <div className="rounded-3xl border border-ink/10 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold">Upcoming trips</h2>
          <Link href="/dashboard/bookings" className="text-sm font-semibold text-brand-700 hover:underline">
            All bookings
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="rounded-2xl bg-mist p-6 text-center text-sm text-ink/60">
            No upcoming trips. <Link href="/cars" className="font-semibold text-brand-700 hover:underline">Find a car</Link>
          </div>
        ) : (
          <ul className="divide-y divide-ink/8">
            {upcoming.slice(0, 5).map((b) => (
              <li key={b.id}>
                <Link href={`/dashboard/bookings/${b.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-brand-700">
                  <span>
                    <span className="block font-semibold">{b.carName}</span>
                    <span className="text-ink/55">
                      {b.pickupDate} → {b.returnDate} · {b.city}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold">{formatPKR(b.total)}</span>
                    <BookingStatusBadge status={b.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
