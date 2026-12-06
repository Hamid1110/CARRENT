import type { Car, Deal, PriceBreakdown } from "./types";

export const DRIVER_PER_DAY = 2500;
export const INSURANCE_PER_DAY = 800;

/** Formats a number as Pakistani Rupees, e.g. "Rs 12,500". */
export function formatPKR(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

/** Daily price after the car's own discount. */
export function discountedRate(car: Pick<Car, "pricePerDay" | "discount">): number {
  return Math.round(car.pricePerDay * (1 - car.discount / 100));
}

/** Whole days between two yyyy-mm-dd dates (0 if invalid or not in order). */
export function daysBetween(from: string, to: string): number {
  if (!from || !to) return 0;
  const start = new Date(from).getTime();
  const end = new Date(to).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

/** Returns the deal for a promo code if it is active and applies to this car. */
export function findPromo(
  code: string,
  deals: Deal[],
  car: Pick<Car, "type">,
  days: number,
): { deal?: Deal; error?: string } {
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return {};
  const deal = deals.find((d) => d.code.toUpperCase() === trimmed);
  if (!deal || !deal.active) return { error: "This promo code is not valid." };
  if (deal.validUntil < new Date().toISOString().slice(0, 10)) return { error: "This promo code has expired." };
  if (deal.appliesTo !== "All" && deal.appliesTo !== car.type)
    return { error: `This code only works on ${deal.appliesTo} cars.` };
  if (days > 0 && days < deal.minDays)
    return { error: `This code needs a rental of at least ${deal.minDays} days.` };
  return { deal };
}

export function calculatePrice(
  car: Pick<Car, "pricePerDay" | "discount">,
  days: number,
  withDriver: boolean,
  insurance: boolean,
  deal?: Deal,
): PriceBreakdown {
  const dailyRate = discountedRate(car);
  const rentalCost = dailyRate * days;
  const carSavings = (car.pricePerDay - dailyRate) * days;
  const promoSavings = deal ? Math.round((rentalCost * deal.discountPercent) / 100) : 0;
  const driverCost = withDriver ? DRIVER_PER_DAY * days : 0;
  const insuranceCost = insurance ? INSURANCE_PER_DAY * days : 0;
  return {
    days,
    baseRate: car.pricePerDay,
    dailyRate,
    rentalCost,
    carSavings,
    promoSavings,
    driverCost,
    insuranceCost,
    total: rentalCost - promoSavings + driverCost + insuranceCost,
  };
}

/** Short unique-enough id for items made in the browser (e.g. gallery photos before saving). */
export function makeId(prefix: string): string {
  return `${prefix}${Date.now().toString(36).toUpperCase().slice(-6)}`;
}
