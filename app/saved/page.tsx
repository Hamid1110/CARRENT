import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SavedCars from "@/components/SavedCars";

export const metadata: Metadata = {
  title: "Saved cars",
  description: "Cars you saved with the heart button, ready to compare and book.",
};

export default function SavedPage() {
  return (
    <>
      <PageHero
        eyebrow="Your list"
        title={
          <>
            Saved <span className="text-accent">cars.</span>
          </>
        }
        subtitle="Cars you liked, all in one place. Compare prices and book when you're ready."
        crumbs={[{ href: "/", label: "Home" }, { label: "Saved" }]}
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <SavedCars />
      </section>
    </>
  );
}
