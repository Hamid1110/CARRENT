import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import ContactInfo from "@/components/ContactInfo";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about a booking, a wedding car or a long-term rental? Send us a message or call 24/7.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            We&apos;re here to <span className="text-accent">help.</span>
          </>
        }
        subtitle="Send us a message and we will reply within a few hours, or call us any time."
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
      />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:px-8">
        <ContactInfo variant="cards" />
        <ContactForm />
      </section>
    </>
  );
}
