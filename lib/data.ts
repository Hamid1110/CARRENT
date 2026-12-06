// Database reads used by Server Components (pages and the root layout).

import { cache } from "react";
import { prisma } from "./prisma";
import { defaultSettings } from "./constants";
import { bookingCarInclude, toBooking, toCar, toDeal, toRoute, toSettings } from "./mappers";
import type { Booking, Car, Deal, SessionUser, SiteSettings, TripRoute } from "./types";

export interface SiteData {
  cars: Car[];
  deals: Deal[];
  routes: TripRoute[];
  settings: SiteSettings;
}

/** Everything the public pages share: the fleet, active promo codes, road trips and site text. */
export const getSiteData = cache(async (): Promise<SiteData> => {
  const [cars, deals, routes, settings] = await Promise.all([
    prisma.car.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.deal.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } }),
    prisma.tripRoute.findMany(),
    prisma.siteSettings.findUnique({ where: { key: "site" } }),
  ]);
  return {
    cars: cars.map(toCar),
    deals: deals.map(toDeal),
    routes: routes.map(toRoute),
    settings: settings ? toSettings(settings) : defaultSettings,
  };
});

/** The logged-in user's own saved car ids and bookings. */
export const getUserData = cache(async (user: SessionUser | null): Promise<{ favourites: string[]; bookings: Booking[] }> => {
  if (!user) return { favourites: [], bookings: [] };
  const [me, bookings] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id }, select: { favouriteIds: true } }),
    prisma.booking.findMany({ where: { userId: user.id }, include: bookingCarInclude, orderBy: { createdAt: "desc" } }),
  ]);
  return { favourites: me?.favouriteIds ?? [], bookings: bookings.map(toBooking) };
});
