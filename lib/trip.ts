import type { Car, CarType, Deal, Terrain, TripRoute } from "./types";
import { calculatePrice, findPromo } from "./pricing";

/** Rough fuel price per litre in PKR (an estimate for the planner only). */
export const PETROL_PRICE = 270;
/** Rough cost per km for an electric car (charging). */
const ELECTRIC_COST_PER_KM = 6;

/** Average km per litre for each type of car. */
const KM_PER_LITRE: Record<CarType, number> = {
  Economy: 16,
  Sedan: 13,
  SUV: 9,
  Luxury: 9,
  Sports: 7,
  Electric: 0,
  Pickup: 8,
};

/** Which car types make sense on each kind of road. */
export const SUITABLE_TYPES: Record<Terrain, CarType[]> = {
  Motorway: ["Economy", "Sedan", "SUV", "Luxury", "Sports", "Electric", "Pickup"],
  Highway: ["Economy", "Sedan", "SUV", "Luxury", "Electric", "Pickup"],
  Mountain: ["SUV", "Pickup"],
};

/** Days we suggest: one day of driving for every ~8 hours on the road (round trip), plus a day to enjoy it. */
export function suggestedDays(route: TripRoute): number {
  return Math.max(1, Math.ceil((route.hours * 2) / 8) + 1);
}

/** Fuel cost for the full round trip in this car. */
export function fuelCost(car: Pick<Car, "type" | "fuel">, roundTripKm: number): number {
  if (car.fuel === "Electric") return Math.round(roundTripKm * ELECTRIC_COST_PER_KM);
  const base = KM_PER_LITRE[car.type] || 10;
  const kmPerLitre = car.fuel === "Hybrid" ? base * 1.4 : base;
  return Math.round((roundTripKm / kmPerLitre) * PETROL_PRICE);
}

export interface TripQuote {
  car: Car;
  rental: number;
  fuel: number;
  promoCode?: string;
  promoSavings: number;
  total: number;
}

/** Cars that fit the route and the group, with a full trip cost, cheapest first. */
export function quoteTrip(cars: Car[], deals: Deal[], route: TripRoute, days: number, travellers: number): TripQuote[] {
  const roundTripKm = route.distanceKm * 2;
  // Electric cars are only suggested where charging is easy (short motorway / highway trips).
  const evOk = route.terrain !== "Mountain" && route.distanceKm <= 400;

  return cars
    .filter((car) => car.available && car.seats >= travellers)
    .filter((car) => SUITABLE_TYPES[route.terrain].includes(car.type))
    .filter((car) => car.type !== "Electric" || evOk)
    .map((car) => {
      // Try every active deal and keep the one that saves the most.
      let best: { code?: string; savings: number } = { savings: 0 };
      for (const deal of deals) {
        const { deal: ok } = findPromo(deal.code, deals, car, days);
        if (!ok) continue;
        const savings = calculatePrice(car, days, false, false, ok).promoSavings;
        if (savings > best.savings) best = { code: ok.code, savings };
      }
      const rental = calculatePrice(car, days, false, false).rentalCost;
      const fuel = fuelCost(car, roundTripKm);
      return { car, rental, fuel, promoCode: best.code, promoSavings: best.savings, total: rental - best.savings + fuel };
    })
    .sort((a, b) => a.total - b.total);
}
