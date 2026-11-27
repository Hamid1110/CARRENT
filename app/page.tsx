import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, KeyRound, Search } from "lucide-react";
import Button from "@/components/Button";
import FeaturedCars from "@/components/FeaturedCars";
import HeroSection from "@/components/HeroSection";
import HelpMeChoose from "@/components/HelpMeChoose";
import Reveal from "@/components/Reveal";
import Particles from "@/components/Particles";
import Tilt3D from "@/components/Tilt3D";
import SectionHeading from "@/components/SectionHeading";
import TypeGrid from "@/components/TypeGrid";

export const metadata: Metadata = {
  title: "Safar Rent a Car — Rent clean cars at clear prices",
  description:
    "Rent a car in Lahore, Karachi, Islamabad and more. Browse 20+ cars, see every angle and book online in minutes.",
};

const steps = [
  { icon: Search, title: "Pick a car", text: "Filter by type, city and budget." },
  { icon: CalendarCheck, title: "Choose dates", text: "See the full price before you book." },
  { icon: KeyRound, title: "Drive away", text: "We confirm by phone. Pay at pickup." },
];

export default function HomePage() {
  return (
    <>
      <HeroSection />

      {/* Browse by type */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Browse by type" title="What are you driving today?" align="center" />
        <TypeGrid />
      </section>

      {/* Featured cars */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured"
            title="Popular right now."
            action={
              <Button href="/cars" variant="dark">
                All cars <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <FeaturedCars />
        </div>
      </section>

      {/* Quiz + compare */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Not sure which car?" title="Let us help you choose." align="center" />
        <HelpMeChoose />
      </section>

      {/* How it works — kept short */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 120} className="h-full">
                <Tilt3D max={10} className="h-full rounded-2xl">
                  <div className="flex h-full items-center gap-4 rounded-2xl border border-ink/10 bg-white p-5 [transform-style:preserve-3d]">
                    <span className="pop-3d cta-accent grid h-12 w-12 shrink-0 place-items-center rounded-2xl">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-brand-700">STEP {i + 1}</p>
                      <h3 className="font-display text-lg font-extrabold">{step.title}</h3>
                      <p className="text-sm text-ink/60">{step.text}</p>
                    </div>
                  </div>
                </Tilt3D>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-navy px-6 py-14 text-center text-white sm:px-12">
            <div className="bg-dots-dark pointer-events-none absolute inset-0" />
            <Particles />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[50%] -translate-x-1/2 rounded-full bg-accent/30 blur-[100px]" />
            <h2 className="relative font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Your next trip starts here.
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/70">
              Clean cars, clear prices and real people on the phone, day or night.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Button href="/cars" size="lg">
                Find a car <ArrowRight className="h-5 w-5" />
              </Button>
              <Button href="/contact" size="lg" variant="secondary">
                Talk to us
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
