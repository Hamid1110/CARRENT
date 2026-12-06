import type { CarType, SiteSettings } from "./types";

export const CAR_TYPES: CarType[] = ["Economy", "Sedan", "SUV", "Luxury", "Sports", "Electric", "Pickup"];

export const CITIES = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan"];

/** Site text used by the seed script and by "Reset to defaults" in Admin → Site settings. */
export const defaultSettings: SiteSettings = {
  heroEyebrow: "Car rental · Made for Pakistan",
  heroTitle: "Rent the right car,",
  heroHighlight: "in minutes.",
  heroSubtitle:
    "From small city cars to luxury SUVs for the baraat. Clean cars and clear prices, booked online in a few taps.",
  phone: "0300 1234567",
  email: "hello@safar-rentals.pk",
  address: "Main Boulevard, Gulberg III, Lahore",
  hours: "24 hours, 7 days a week",
  announcementEnabled: true,
  announcementText: "Weekend special: 15% off with code WEEKEND15",
  announcementLink: "/road-trips#passes",
};
