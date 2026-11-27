"use client";

// Client Component: holds the app's shared state (cars, deals, bookings, saved cars, site settings)
// in React state, so the admin page, booking form and navbar all see the same data.
// There is no backend, so it is kept in this browser's localStorage between visits.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { cars as initialCars } from "@/data/cars";
import { deals as initialDeals } from "@/data/deals";
import { defaultSettings } from "@/data/settings";
import { routes as initialRoutes } from "@/data/routes";
import type { Booking, BookingStatus, Car, Deal, SiteSettings, TripRoute } from "@/lib/types";

const STORAGE_KEY = "safar-rentals-v2";

interface StoredState {
  cars: Car[];
  deals: Deal[];
  bookings: Booking[];
  favourites: string[];
  settings: SiteSettings;
  routes: TripRoute[];
}

interface RentalStoreValue extends StoredState {
  ready: boolean;
  /** True when the browser storage is full (too many large photos). */
  storageFull: boolean;
  saveSettings: (settings: SiteSettings) => void;
  saveRoute: (route: TripRoute) => void;
  deleteRoute: (id: string) => void;
  getCar: (id: string) => Car | undefined;
  saveCar: (car: Car) => void;
  deleteCar: (id: string) => void;
  saveDeal: (deal: Deal) => void;
  deleteDeal: (id: string) => void;
  addBooking: (booking: Booking) => void;
  setBookingStatus: (id: string, status: BookingStatus) => void;
  toggleFavourite: (carId: string) => void;
  isFavourite: (carId: string) => boolean;
  resetDemoData: () => void;
}

const RentalStoreContext = createContext<RentalStoreValue | null>(null);

const defaultState: StoredState = {
  cars: initialCars,
  deals: initialDeals,
  bookings: [],
  favourites: [],
  settings: defaultSettings,
  routes: initialRoutes,
};

interface RentalStoreProviderProps {
  children: ReactNode;
}

export function RentalStoreProvider({ children }: RentalStoreProviderProps) {
  const [state, setState] = useState<StoredState>(defaultState);
  const [ready, setReady] = useState(false);
  const [storageFull, setStorageFull] = useState(false);

  // Load saved data once, after the first render (localStorage only exists in the browser).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<StoredState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from an external store on mount
        setState({
          ...defaultState,
          ...saved,
          settings: { ...defaultSettings, ...saved.settings },
          cars: (saved.cars ?? initialCars).map((c) => ({ ...c, gallery: c.gallery ?? [], featured: c.featured ?? false })),
        });
      }
    } catch {
      // Ignore broken saved data and keep the defaults.
    }
    setReady(true);
  }, []);

  // Save every change.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reflects the result of writing to storage
      setStorageFull(false);
    } catch {
      // Storage can be full (large uploaded photos); the app still works in memory.
      setStorageFull(true);
    }
  }, [state, ready]);

  const saveCar = useCallback((car: Car) => {
    setState((s) => {
      const exists = s.cars.some((c) => c.id === car.id);
      return {
        ...s,
        cars: exists ? s.cars.map((c) => (c.id === car.id ? car : c)) : [car, ...s.cars],
      };
    });
  }, []);

  const deleteCar = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      cars: s.cars.filter((c) => c.id !== id),
      favourites: s.favourites.filter((f) => f !== id),
    }));
  }, []);

  const saveDeal = useCallback((deal: Deal) => {
    setState((s) => {
      const exists = s.deals.some((d) => d.id === deal.id);
      return {
        ...s,
        deals: exists ? s.deals.map((d) => (d.id === deal.id ? deal : d)) : [deal, ...s.deals],
      };
    });
  }, []);

  const deleteDeal = useCallback((id: string) => {
    setState((s) => ({ ...s, deals: s.deals.filter((d) => d.id !== id) }));
  }, []);

  const addBooking = useCallback((booking: Booking) => {
    setState((s) => ({ ...s, bookings: [booking, ...s.bookings] }));
  }, []);

  const setBookingStatus = useCallback((id: string, status: BookingStatus) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
  }, []);

  const toggleFavourite = useCallback((carId: string) => {
    setState((s) => ({
      ...s,
      favourites: s.favourites.includes(carId)
        ? s.favourites.filter((f) => f !== carId)
        : [...s.favourites, carId],
    }));
  }, []);

  const saveSettings = useCallback((settings: SiteSettings) => {
    setState((s) => ({ ...s, settings }));
  }, []);

  const saveRoute = useCallback((route: TripRoute) => {
    setState((s) => {
      const exists = s.routes.some((r) => r.id === route.id);
      return { ...s, routes: exists ? s.routes.map((r) => (r.id === route.id ? route : r)) : [...s.routes, route] };
    });
  }, []);

  const deleteRoute = useCallback((id: string) => {
    setState((s) => ({ ...s, routes: s.routes.filter((r) => r.id !== id) }));
  }, []);

  const resetDemoData = useCallback(() => setState(defaultState), []);

  const value = useMemo<RentalStoreValue>(
    () => ({
      ...state,
      ready,
      storageFull,
      saveSettings,
      saveRoute,
      deleteRoute,
      getCar: (id) => state.cars.find((c) => c.id === id),
      saveCar,
      deleteCar,
      saveDeal,
      deleteDeal,
      addBooking,
      setBookingStatus,
      toggleFavourite,
      isFavourite: (carId) => state.favourites.includes(carId),
      resetDemoData,
    }),
    [state, ready, storageFull, saveSettings, saveRoute, deleteRoute, saveCar, deleteCar, saveDeal, deleteDeal, addBooking, setBookingStatus, toggleFavourite, resetDemoData],
  );

  return <RentalStoreContext.Provider value={value}>{children}</RentalStoreContext.Provider>;
}

export function useRentalStore(): RentalStoreValue {
  const ctx = useContext(RentalStoreContext);
  if (!ctx) throw new Error("useRentalStore must be used inside <RentalStoreProvider>");
  return ctx;
}
