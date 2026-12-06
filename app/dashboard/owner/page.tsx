import type { Metadata } from "next";
import OwnerPanel from "@/components/dashboard/OwnerPanel";
import { bookingCarInclude, toBooking, toCar } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { requirePageRole } from "@/lib/session";

export const metadata: Metadata = { title: "My listed cars" };

/**
 * Server Component for the OWNER role: only cars where ownerId = this user,
 * and only bookings for those cars, are read from the database.
 */
export default async function OwnerPage() {
  const user = await requirePageRole("/dashboard/owner", "OWNER", "ADMIN");
  const [cars, bookings] = await Promise.all([
    prisma.car.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({ where: { car: { ownerId: user.id } }, include: bookingCarInclude, orderBy: { createdAt: "desc" } }),
  ]);
  return <OwnerPanel cars={cars.map(toCar)} bookings={bookings.map(toBooking)} />;
}
