"use client";

// Client Component: picks the cars the admin marked as "featured" in the store
// and shows them in the 3D carousel.

import { useRentalStore } from "./providers/RentalStore";
import Carousel3D from "./Carousel3D";

interface FeaturedCarsProps {
  limit?: number;
}

export default function FeaturedCars({ limit = 8 }: FeaturedCarsProps) {
  const { cars } = useRentalStore();
  const featured = cars.filter((c) => c.featured);
  const list = (featured.length >= 3 ? featured : [...cars].sort((a, b) => b.rating - a.rating)).slice(0, limit);
  return <Carousel3D cars={list} />;
}
