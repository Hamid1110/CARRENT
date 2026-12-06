// Turn Prisma records into the plain objects the UI uses (no Date objects, no extra fields).

import type {
  Booking as DbBooking,
  Car as DbCar,
  Deal as DbDeal,
  SiteSettings as DbSettings,
  TripRoute as DbRoute,
} from "@prisma/client";
import type { Booking, Car, CarType, Deal, GalleryLabel, SiteSettings, TripRoute } from "./types";

export function toCar(c: DbCar): Car {
  return {
    id: c.id,
    ownerId: c.ownerId,
    name: c.name,
    brand: c.brand,
    model: c.model,
    year: c.year,
    type: c.type,
    image: c.image,
    gallery: c.gallery.map((g) => ({ id: g.id, label: g.label as GalleryLabel, src: g.src })),
    featured: c.featured,
    pricePerDay: c.pricePerDay,
    discount: c.discount,
    seats: c.seats,
    transmission: c.transmission,
    fuel: c.fuel,
    city: c.city,
    rating: c.rating,
    trips: c.trips,
    available: c.available,
    description: c.description,
    features: c.features,
  };
}

/** A booking plus the car's name and photo, which the booking lists show. */
export function toBooking(b: DbBooking & { car: Pick<DbCar, "name" | "image"> }): Booking {
  return {
    id: b.id,
    ref: b.ref,
    userId: b.userId,
    carId: b.carId,
    carName: b.car.name,
    carImage: b.car.image,
    customerName: b.customerName,
    phone: b.phone,
    email: b.email,
    city: b.city,
    pickupDate: b.pickupDate,
    returnDate: b.returnDate,
    days: b.days,
    withDriver: b.withDriver,
    insurance: b.insurance,
    promoCode: b.promoCode,
    total: b.total,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
  };
}

export function toDeal(d: DbDeal): Deal {
  return {
    id: d.id,
    title: d.title,
    description: d.description,
    code: d.code,
    discountPercent: d.discountPercent,
    appliesTo: d.appliesTo as CarType | "All",
    minDays: d.minDays,
    validUntil: d.validUntil,
    active: d.active,
  };
}

export function toRoute(r: DbRoute): TripRoute {
  return { id: r.id, from: r.from, to: r.to, distanceKm: r.distanceKm, hours: r.hours, terrain: r.terrain, highlight: r.highlight };
}

export function toSettings(s: DbSettings): SiteSettings {
  return {
    heroEyebrow: s.heroEyebrow,
    heroTitle: s.heroTitle,
    heroHighlight: s.heroHighlight,
    heroSubtitle: s.heroSubtitle,
    phone: s.phone,
    email: s.email,
    address: s.address,
    hours: s.hours,
    announcementEnabled: s.announcementEnabled,
    announcementText: s.announcementText,
    announcementLink: s.announcementLink,
  };
}

/** Prisma `include` used whenever bookings are loaded for a list. */
export const bookingCarInclude = { car: { select: { name: true, image: true } } } as const;

/** Fields of a user that are safe to send to the browser or an API client. */
export const publicUserSelect = { id: true, name: true, email: true, role: true, phone: true, createdAt: true } as const;
