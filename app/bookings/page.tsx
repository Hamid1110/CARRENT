import type { Metadata } from "next";
import MyBookings from "@/components/MyBookings";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "My bookings",
  description: "Your booking summary: dates, extras, status and total price for every car you have booked.",
};

export default function BookingsPage() {
  return (
    <>
      <PageHero
        eyebrow="Booking summary"
        title={
          <>
            My <span className="text-accent">bookings.</span>
          </>
        }
        subtitle="Every booking you make shows up here with its status and total price."
        crumbs={[{ href: "/", label: "Home" }, { label: "My bookings" }]}
      />
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <MyBookings />
      </section>
    </>
  );
}
