// Shared TypeScript types for every kind of record in the app.

export type CarType =
  | "Economy"
  | "Sedan"
  | "SUV"
  | "Luxury"
  | "Sports"
  | "Electric"
  | "Pickup";

export type Transmission = "Automatic" | "Manual";
export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric";

/** Which side / part of the car a gallery photo shows. */
export type GalleryLabel =
  | "Front"
  | "Side"
  | "Rear"
  | "Interior"
  | "Dashboard"
  | "Seats"
  | "Boot"
  | "Wheels"
  | "Instruments";

export const EXTERIOR_LABELS: GalleryLabel[] = ["Front", "Side", "Rear", "Wheels"];

export interface GalleryImage {
  id: string;
  label: GalleryLabel;
  src: string;
}

export interface Car {
  id: string;
  ownerId?: string | null; // set when the car is listed by an OWNER account
  name: string;
  brand: string;
  model: string;
  year: number;
  type: CarType;
  image: string; // cover photo used on cards
  gallery: GalleryImage[]; // extra photos from every side, shown on the detail page
  featured: boolean; // shown in the home slideshow and "Popular right now"
  pricePerDay: number; // in PKR
  discount: number; // percent off the daily price, 0 = no discount
  seats: number;
  transmission: Transmission;
  fuel: FuelType;
  city: string;
  rating: number;
  trips: number;
  available: boolean;
  description: string;
  features: string[];
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPercent: number;
  appliesTo: CarType | "All";
  minDays: number;
  validUntil: string; // ISO date
  active: boolean;
}

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface Booking {
  id: string; // database id, used in /dashboard/bookings/[id]
  ref: string; // short reference shown to the customer, e.g. SF-8K2Q1Z
  userId: string;
  carId: string;
  carName: string;
  carImage: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  withDriver: boolean;
  insurance: boolean;
  promoCode: string;
  total: number;
  status: BookingStatus;
  createdAt: string;
}

export type Role = "USER" | "OWNER" | "ADMIN";

/** The logged-in user as the app sees it (never includes the password hash). */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Review {
  id: string;
  rating: number;
  text: string;
  userName: string;
  userId: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  text: string;
  rating: number;
}

export interface PriceBreakdown {
  days: number;
  baseRate: number;
  dailyRate: number;
  rentalCost: number;
  carSavings: number;
  promoSavings: number;
  driverCost: number;
  insuranceCost: number;
  total: number;
}

/** Site-wide text the admin can edit in "Site settings". */
export interface SiteSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
}

export type Terrain = "Motorway" | "Highway" | "Mountain";

/** A popular road trip shown in the Road Trip planner (editable in admin). */
export interface TripRoute {
  id: string;
  from: string;
  to: string;
  distanceKm: number; // one way
  hours: number; // one-way driving time
  terrain: Terrain;
  highlight: string; // short line about what you will see
}
