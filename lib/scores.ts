import type { Car, CarType } from "./types";

/** Rough 0–100 scores for a car, worked out from its type, fuel, seats, year and rating. */
export interface CarScores {
  speed: number;
  comfort: number;
  economy: number;
  space: number;
}

const clamp = (n: number) => Math.max(5, Math.min(100, Math.round(n)));

const SPEED: Record<CarType, number> = {
  Sports: 95,
  Luxury: 80,
  Electric: 82,
  Sedan: 62,
  SUV: 58,
  Pickup: 50,
  Economy: 45,
};
const COMFORT: Record<CarType, number> = {
  Luxury: 95,
  Electric: 82,
  SUV: 80,
  Sedan: 75,
  Sports: 65,
  Pickup: 60,
  Economy: 50,
};
const ECONOMY: Record<CarType, number> = {
  Electric: 98,
  Economy: 85,
  Sedan: 70,
  SUV: 45,
  Luxury: 40,
  Pickup: 40,
  Sports: 30,
};

export function carScores(car: Car): CarScores {
  return {
    speed: clamp(SPEED[car.type] + (car.year - 2021) * 2),
    comfort: clamp(COMFORT[car.type] + (car.rating - 4.6) * 20),
    economy: clamp(car.fuel === "Hybrid" ? 88 : ECONOMY[car.type]),
    space: clamp((car.seats / 8) * 100 + (car.type === "SUV" ? 10 : 0)),
  };
}
