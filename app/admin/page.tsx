import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import PageHero from "@/components/PageHero";
import { defaultSettings } from "@/lib/constants";
import { bookingCarInclude, toBooking, toCar, toDeal, toRoute, toSettings } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { requirePageRole } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin panel",
  description: "Manage the car fleet, upload car pictures, set discounts and deals, handle bookings and users.",
  robots: { index: false },
};

/**
 * Server Component: the proxy already sends non-admins away, but the role is checked
 * again here before any data is read. Everything comes straight from MongoDB.
 */
export default async function AdminPage() {
  const admin = await requirePageRole("/admin", "ADMIN");

  const [cars, deals, bookings, routes, settings, users, messages] = await Promise.all([
    prisma.car.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.deal.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.booking.findMany({ include: bookingCarInclude, orderBy: { createdAt: "desc" } }),
    prisma.tripRoute.findMany(),
    prisma.siteSettings.findUnique({ where: { key: "site" } }),
    // select (not include) so the password hash is never loaded
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { bookings: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Admin"
        title={
          <>
            Manage <span className="text-accent">everything.</span>
          </>
        }
        subtitle="Add or edit cars and their pictures, set discounts, create promo deals, update booking status and manage user roles. Changes are saved to the database."
        crumbs={[{ href: "/", label: "Home" }, { label: "Admin" }]}
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <AdminDashboard
          cars={cars.map(toCar)}
          deals={deals.map(toDeal)}
          bookings={bookings.map(toBooking)}
          routes={routes.map(toRoute)}
          settings={settings ? toSettings(settings) : defaultSettings}
          users={users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt.toISOString(), bookings: u._count.bookings }))}
          messages={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
          currentUserId={admin.id}
        />
      </section>
    </>
  );
}
