import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cars, getCarById } from "@/data/cars";
import LiveCarDetail from "@/components/LiveCarDetail";

/** Cars created in the admin page get ids starting with this prefix. */
const ADMIN_CAR_PREFIX = "new-";

/** Pre-build a page for every car in the mock data. */
export function generateStaticParams() {
  return cars.map((car) => ({ id: car.id }));
}

export async function generateMetadata({ params }: PageProps<"/cars/[id]">): Promise<Metadata> {
  const { id } = await params;
  const car = getCarById(id);
  if (!car) return { title: "Car details" };
  return {
    title: `${car.name} ${car.year} for rent`,
    description: `Rent the ${car.name} (${car.type}, ${car.seats} seats, ${car.transmission}) in ${car.city}. ${car.description}`,
  };
}

export default async function CarDetailPage({ params }: PageProps<"/cars/[id]">) {
  const { id } = await params;
  const car = getCarById(id);

  // Unknown id → 404. Admin-added cars only exist in the browser, so they are allowed through.
  if (!car && !id.startsWith(ADMIN_CAR_PREFIX)) notFound();

  return <LiveCarDetail id={id} initialCar={car} />;
}
