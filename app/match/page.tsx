import type { Metadata } from "next";
import CarMatchQuiz from "@/components/CarMatchQuiz";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Find your perfect car",
  description: "Answer four quick questions and we'll match you with the best cars for your trip, group and budget.",
};

export default function MatchPage() {
  return (
    <>
      <PageHero
        eyebrow="Car match quiz"
        title={
          <>
            Find your <span className="text-accent">perfect car.</span>
          </>
        }
        subtitle="Four quick questions. We'll do the thinking and show your best matches."
        crumbs={[{ href: "/", label: "Home" }, { label: "Car match" }]}
      />
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <CarMatchQuiz />
      </section>
    </>
  );
}
