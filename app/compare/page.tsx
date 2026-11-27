import type { Metadata } from "next";
import { Suspense } from "react";
import CarCompare from "@/components/CarCompare";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Compare & drag race",
  description:
    "Pick two cars, compare price, speed, comfort, economy and space side by side, then watch them drag race.",
};

/** Reads ?a= and ?b= so a car page can link here with that car already chosen. */
async function CompareWithParams({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const params = await searchParams;
  const a = typeof params.a === "string" ? params.a : undefined;
  const b = typeof params.b === "string" ? params.b : undefined;
  return <CarCompare key={`${a}-${b}`} initialA={a} initialB={b} />;
}

export default function ComparePage({ searchParams }: PageProps<"/compare">) {
  return (
    <>
      <PageHero
        eyebrow="Compare"
        title={
          <>
            Two cars. <span className="text-accent">One winner.</span>
          </>
        }
        subtitle="Choose any two cars to see them head to head, then start the drag race."
        crumbs={[{ href: "/", label: "Home" }, { href: "/cars", label: "Cars" }, { label: "Compare" }]}
      />
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-cloud" />}>
          <CompareWithParams searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
