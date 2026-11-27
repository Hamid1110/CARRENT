import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import DealsGrid from "@/components/DealsGrid";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import TripPlanner from "@/components/TripPlanner";
import SpinWheel from "@/components/SpinWheel";

export const metadata: Metadata = {
  title: "Road trips & offers",
  description:
    "Plan a road trip across Pakistan: pick a route, see it on an animated map, and get the best cars with the full trip cost and promo codes applied.",
};

export default function RoadTripsPage() {
  return (
    <>
      <PageHero
        eyebrow="Road trip planner"
        title={
          <>
            Where are you <span className="text-accent">driving to?</span>
          </>
        }
        subtitle="Pick a trip and we'll map the road, work out fuel and days, and show the cars that suit it, with the best promo code already applied."
        crumbs={[{ href: "/", label: "Home" }, { label: "Road trips" }]}
      />

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <TripPlanner />
      </section>

      <section id="passes" className="scroll-mt-32 border-t border-ink/10 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Safar passes"
            title={
              <span className="inline-flex items-center gap-3">
                <Ticket className="h-8 w-8 text-accent" /> Your discount tickets.
              </span>
            }
            subtitle="Tap a code to copy it, then paste it in the promo box when you book."
          />
          <div className="mb-10">
            <SpinWheel />
          </div>
          <DealsGrid featureFirst />
        </div>
      </section>
    </>
  );
}
