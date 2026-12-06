// Seed data: road trips. Only used by prisma/seed.ts.
import type { TripRoute } from "../../lib/types";

/** Popular road trips in Pakistan. Distances and times are approximate (one way). */
export const routes: TripRoute[] = [
  { id: "isb-naran", from: "Islamabad", to: "Naran", distanceKm: 270, hours: 6.5, terrain: "Mountain", highlight: "Kaghan valley, Saif-ul-Malook lake and rivers." },
  { id: "lhr-isb", from: "Lahore", to: "Islamabad", distanceKm: 375, hours: 4.5, terrain: "Motorway", highlight: "Smooth M-2 motorway through the Salt Range." },
  { id: "isb-murree", from: "Islamabad", to: "Murree", distanceKm: 64, hours: 1.5, terrain: "Mountain", highlight: "Pine forests, Mall Road and cool hill air." },
  { id: "isb-hunza", from: "Islamabad", to: "Hunza", distanceKm: 610, hours: 14, terrain: "Mountain", highlight: "Karakoram Highway, Attabad lake and glaciers." },
  { id: "khi-hyd", from: "Karachi", to: "Hyderabad", distanceKm: 165, hours: 2.5, terrain: "Motorway", highlight: "Quick M-9 run to the city of bangles." },
  { id: "lhr-multan", from: "Lahore", to: "Multan", distanceKm: 340, hours: 4, terrain: "Motorway", highlight: "M-3 & M-4 motorway to the city of saints." },
  { id: "isb-swat", from: "Islamabad", to: "Swat", distanceKm: 250, hours: 4.5, terrain: "Highway", highlight: "Swat motorway, Mingora and the green valley." },
  { id: "khi-gwadar", from: "Karachi", to: "Gwadar", distanceKm: 640, hours: 9, terrain: "Highway", highlight: "Makran coastal highway and Hingol national park." },
];
