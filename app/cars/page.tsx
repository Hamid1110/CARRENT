import type { Metadata } from "next";
import { Suspense } from "react";
import { CAR_TYPES } from "@/lib/constants";
import type { CarType } from "@/lib/types";
import { Sparkles, Swords } from "lucide-react";
import Button from "@/components/Button";
import CarBrowser from "@/components/CarBrowser";
import PageHero from "@/components/PageHero";
import CarGridSkeleton from "@/components/CarGridSkeleton";

export const metadata: Metadata = {
  title: "All cars",
  description: "Search, filter and sort every car for rent: economy, sedan, SUV, luxury, sports, electric and pickup.",
};

/** Reads ?type= and ?q= from the URL (e.g. links from the home page) and passes them to the browser. */
async function BrowserWithParams({ searchParams }: { searchParams: PageProps<"/cars">["searchParams"] }) {
  const params = await searchParams;
  const rawType = typeof params.type === "string" ? params.type : "All";
  const initialType = (CAR_TYPES as string[]).includes(rawType) ? (rawType as CarType) : "All";
  const initialQuery = typeof params.q === "string" ? params.q : "";
  return <CarBrowser key={`${initialType}-${initialQuery}`} initialType={initialType} initialQuery={initialQuery} />;
}

export default function CarsPage({ searchParams }: PageProps<"/cars">) {
  return (
    <>
      <PageHero
        eyebrow="Our fleet"
        title={
          <>
            Find your <span className="text-accent">perfect ride.</span>
          </>
        }
        subtitle="Search by name or city, filter by type and budget, and sort by price or rating."
        crumbs={[{ href: "/", label: "Home" }, { label: "Cars" }]}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/match" variant="secondary" size="sm">
            <Sparkles className="h-4 w-4 text-accent" /> Find my perfect car
          </Button>
          <Button href="/compare" variant="secondary" size="sm">
            <Swords className="h-4 w-4 text-hot" /> Compare & drag race
          </Button>
        </div>
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Suspense fallback={<CarGridSkeleton />}>
          <BrowserWithParams searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
