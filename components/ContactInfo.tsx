"use client";

// Client Component: phone, email, address and hours come from "Site settings"
// in the shared store, so the admin can change them in one place.

import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";
import Reveal from "./Reveal";

interface ContactInfoProps {
  /** "list" = compact list for the dark footer, "cards" = big cards for the Contact page. */
  variant: "list" | "cards";
}

export default function ContactInfo({ variant }: ContactInfoProps) {
  const { settings } = useRentalStore();
  const items = [
    { icon: Phone, label: "Call or WhatsApp", value: settings.phone },
    { icon: Mail, label: "Email", value: settings.email },
    { icon: MapPin, label: "Head office", value: settings.address },
    { icon: Clock3, label: "Open", value: settings.hours },
  ].filter((item) => item.value.trim());

  if (variant === "list") {
    return (
      <ul className="mt-4 space-y-3 text-sm text-white/75">
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-2.5">
            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" /> {item.value}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="space-y-4">
      {items.map((item, i) => (
        <li key={item.label}>
          <Reveal delay={i * 90}>
            <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-5 transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg">
              <span className="cta-accent grid h-12 w-12 shrink-0 place-items-center rounded-xl">
                <item.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-ink/55">{item.label}</span>
                <span className="font-semibold">{item.value}</span>
              </span>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
