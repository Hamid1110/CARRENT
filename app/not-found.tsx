import type { Metadata } from "next";
import { ArrowLeft, CarFront } from "lucide-react";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page or car you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden bg-mist pt-44 pb-16">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-[40vw] -translate-x-1/2 rounded-full bg-accent/15 blur-[110px]" />
      <div className="relative mx-auto max-w-xl px-4 text-center">
        {/* a lost car driving in circles around the 404 */}
        <div className="relative mx-auto grid h-56 w-56 place-items-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-ink/15" />
          <p className="font-display text-7xl font-extrabold tracking-tighter text-ink/20">404</p>
          <div className="orbit absolute inset-0" aria-hidden="true">
            <span className="orbit-counter absolute -top-6 left-1/2 -ml-6 block h-12 w-12">
              <span className="cta-accent grid h-12 w-12 place-items-center rounded-2xl">
                <CarFront className="h-6 w-6" />
              </span>
            </span>
          </div>
        </div>
        <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight">Wrong turn!</h1>
        <p className="mt-3 text-lg text-ink/65">
          We couldn&apos;t find that page or car. It may have been moved or never existed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/" size="lg" variant="secondary">
            <ArrowLeft className="h-5 w-5" /> Back home
          </Button>
          <Button href="/cars" size="lg">
            Browse cars
          </Button>
        </div>
      </div>
    </section>
  );
}
