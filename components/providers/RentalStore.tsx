"use client";

// Client Component: shares the data the root layout read from the database (cars, deals,
// road trips, site text, and the logged-in user's bookings and saved cars) with the
// interactive components, so they don't each need props passed down.
// Changes go through Server Actions; they revalidate the layout, which sends fresh data here.

import { createContext, useCallback, useContext, useMemo, useOptimistic, useTransition } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toggleFavouriteAction } from "@/app/actions/cars";
import type { Booking, Car, Deal, SessionUser, SiteSettings, TripRoute } from "@/lib/types";

export interface StoreData {
  cars: Car[];
  deals: Deal[];
  routes: TripRoute[];
  settings: SiteSettings;
  /** The logged-in user's own bookings and saved car ids (empty when logged out). */
  bookings: Booking[];
  favourites: string[];
  user: SessionUser | null;
}

interface RentalStoreValue extends StoreData {
  /** Kept for older components: data comes from the server, so it is always ready. */
  ready: true;
  getCar: (id: string) => Car | undefined;
  toggleFavourite: (carId: string) => void;
  isFavourite: (carId: string) => boolean;
}

const RentalStoreContext = createContext<RentalStoreValue | null>(null);

interface RentalStoreProviderProps {
  data: StoreData;
  children: ReactNode;
}

export function RentalStoreProvider({ data, children }: RentalStoreProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  // The heart fills in at once; the server's answer then replaces this optimistic list.
  const [favourites, flipFavourite] = useOptimistic(data.favourites, (list: string[], carId: string) =>
    list.includes(carId) ? list.filter((id) => id !== carId) : [...list, carId],
  );

  const toggleFavourite = useCallback(
    (carId: string) => {
      if (!data.user) {
        router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return;
      }
      startTransition(async () => {
        flipFavourite(carId);
        const result = await toggleFavouriteAction(carId);
        if (!result.ok) window.alert(result.error);
      });
    },
    [data.user, router, pathname, flipFavourite],
  );

  const value = useMemo<RentalStoreValue>(
    () => ({
      ...data,
      favourites,
      ready: true,
      getCar: (id) => data.cars.find((c) => c.id === id),
      isFavourite: (carId) => favourites.includes(carId),
      toggleFavourite,
    }),
    [data, favourites, toggleFavourite],
  );

  return <RentalStoreContext.Provider value={value}>{children}</RentalStoreContext.Provider>;
}

export function useRentalStore(): RentalStoreValue {
  const ctx = useContext(RentalStoreContext);
  if (!ctx) throw new Error("useRentalStore must be used inside <RentalStoreProvider>");
  return ctx;
}
