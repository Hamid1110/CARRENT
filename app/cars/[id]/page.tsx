import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CarDetailView from "@/components/CarDetailView";
import { isObjectId } from "@/lib/errors";
import { toCar } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { listReviews } from "@/lib/services/reviews";

/** Server Component: reads the car straight from the database. A bad or unknown id → 404 page. */
async function loadCar(id: string) {
  if (!isObjectId(id)) return null;
  const car = await prisma.car.findUnique({ where: { id } });
  return car ? toCar(car) : null;
}

export async function generateMetadata({ params }: PageProps<"/cars/[id]">): Promise<Metadata> {
  const { id } = await params;
  const car = await loadCar(id);
  if (!car) return { title: "Car not found" };
  return {
    title: `${car.name} ${car.year} for rent`,
    description: `Rent the ${car.name} (${car.type}, ${car.seats} seats, ${car.transmission}) in ${car.city}. ${car.description}`,
  };
}

export default async function CarDetailPage({ params }: PageProps<"/cars/[id]">) {
  const { id } = await params;
  const car = await loadCar(id);
  if (!car) notFound();

  const [similarRows, reviews, user] = await Promise.all([
    prisma.car.findMany({ where: { type: car.type, id: { not: car.id } }, orderBy: { rating: "desc" }, take: 3 }),
    listReviews(car.id),
    getCurrentUser(),
  ]);

  return (
    <CarDetailView
      car={car}
      similar={similarRows.map(toCar)}
      reviews={reviews}
      loggedIn={Boolean(user)}
      myReview={user ? reviews.find((r) => r.userId === user.id) : undefined}
    />
  );
}
