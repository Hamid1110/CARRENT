import type { Metadata } from "next";
import { ArrowRight, Car, HeartHandshake, MapPinned, Users } from "lucide-react";
import { getSiteData } from "@/lib/data";
import { carPhoto } from "@/lib/images";
import Button from "@/components/Button";
import CarImage from "@/components/CarImage";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import JourneyTimeline from "@/components/JourneyTimeline";
import FleetMap from "@/components/FleetMap";

const milestones = [
  {
    year: "2019",
    title: "One car, one phone",
    text: "Started in Lahore renting a single sedan to friends for weddings and weekend trips.",
  },
  {
    year: "2021",
    title: "Islamabad & Karachi",
    text: "Opened pickup points in two more cities and added our first SUVs for the north.",
  },
  {
    year: "2023",
    title: "Booking goes online",
    text: "Customers could see every car, every price and book in a few minutes.",
  },
  {
    year: "2025",
    title: "Electric & luxury",
    text: "Added Tesla, Mercedes and Porsche for people who want something special.",
  },
  {
    year: "2026",
    title: "Road trip planner",
    text: "Plan a whole trip — route, fuel, days and the right car — in one place.",
  },
];

export const metadata: Metadata = {
  title: "About us",
  description: "Who we are and why we started Safar Rent a Car: clean cars, honest prices and friendly service.",
};

const values = [
  { title: "Honest prices", text: "Every rupee is shown before you book. No surprise fuel or cleaning charges." },
  { title: "Cared-for cars", text: "Each car is serviced on time, cleaned and checked before every trip." },
  { title: "People first", text: "Our team answers calls 24/7 and helps if anything goes wrong on the road." },
];

export default async function AboutPage() {
  // Server Component: fleet numbers come straight from the database.
  const { cars } = await getSiteData();
  const totalTrips = cars.reduce((sum, c) => sum + c.trips, 0);

  return (
    <>
      <PageHero
        eyebrow="About Safar"
        title={
          <>
            Renting a car should feel <span className="text-accent">easy.</span>
          </>
        }
        subtitle="Safar (سفر) means journey. We help people across Pakistan get on the road in clean, safe cars at clear prices."
        crumbs={[{ href: "/", label: "Home" }, { label: "About" }]}
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl ring-8 ring-white">
          <CarImage
            src={carPhoto("1533473359331-0135ef1b58bf")}
            alt="A white SUV on a desert road"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div>
          <SectionHeading eyebrow="Our story" title="Started with one car and a phone." />
          <div className="space-y-4 text-lg leading-relaxed text-ink/70">
            <p>
              We began in Lahore, renting a single sedan to friends for weddings and weekend trips. People kept asking
              for more cars, and for an easier way to book.
            </p>
            <p>
              Today Safar has {cars.length}+ cars in six cities, from small hatchbacks to luxury SUVs. You can compare
              them, see the full price and book in a few minutes, without calling around.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <StatCard label="Cars in our fleet" value={`${cars.length}+`} icon={Car} />
            <StatCard label="Trips completed" value={totalTrips.toLocaleString()} icon={Users} highlight />
            <StatCard label="Cities" value="6" icon={MapPinned} />
            <StatCard label="Happy customers" value="98%" icon={HeartHandshake} hint="from post-trip surveys" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Our journey" title="The road so far." align="center" />
        <JourneyTimeline milestones={milestones} />
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="What we believe" title="Our promise to you." align="center" />
          <div className="grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <div key={v.title} className="rounded-3xl border border-ink/10 bg-mist p-7">
                <span className="font-display text-sm font-bold text-ink/35">0{i + 1}</span>
                <h3 className="mt-3 font-display text-xl font-extrabold">{v.title}</h3>
                <p className="mt-2 text-ink/65">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Where to find us" title="Pickup in six cities." align="center" />
        <FleetMap />
        <div className="mt-12 text-center">
          <Button href="/contact" size="lg">
            Get in touch <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </section>
    </>
  );
}
