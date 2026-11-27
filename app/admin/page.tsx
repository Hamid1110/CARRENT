import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Admin panel",
  description: "Manage the car fleet, upload car pictures, set discounts and deals, and handle bookings.",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <>
      <PageHero
        eyebrow="Admin"
        title={
          <>
            Manage <span className="text-accent">everything.</span>
          </>
        }
        subtitle="Add or edit cars and their pictures, set discounts, create promo deals and update booking status. Changes show on the site right away."
        crumbs={[{ href: "/", label: "Home" }, { label: "Admin" }]}
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <AdminDashboard />
      </section>
    </>
  );
}
