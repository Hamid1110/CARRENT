import type { Metadata } from "next";
import MyBookings from "@/components/MyBookings";
import { listBookings } from "@/lib/services/bookings";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "My bookings" };

/** Server Component: only the logged-in user's own bookings are read (mine=true, even for admins). */
export default async function BookingsPage() {
  const user = await requirePageUser("/dashboard/bookings");
  const bookings = await listBookings(user, { mine: "true" });
  return <MyBookings bookings={bookings} />;
}
