// Reviews: anyone can read them; a logged-in user has one review per car (saving again updates it).

import { prisma } from "../prisma";
import { isObjectId, notFound } from "../errors";
import { reviewSchema } from "../validation";
import type { Review, SessionUser } from "../types";

export async function listReviews(carId: string): Promise<Review[]> {
  if (!isObjectId(carId)) throw notFound("Car");
  const rows = await prisma.review.findMany({
    where: { carId },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => ({ id: r.id, rating: r.rating, text: r.text, userId: r.userId, userName: r.user.name, createdAt: r.createdAt.toISOString() }));
}

export async function saveReview(user: SessionUser, input: unknown): Promise<Review> {
  const data = reviewSchema.parse(input);
  const car = await prisma.car.findUnique({ where: { id: data.carId }, select: { id: true } });
  if (!car) throw notFound("Car");
  const review = await prisma.review.upsert({
    where: { userId_carId: { userId: user.id, carId: data.carId } },
    update: { rating: data.rating, text: data.text },
    create: { userId: user.id, carId: data.carId, rating: data.rating, text: data.text },
  });
  // Keep the car's star rating equal to the average of its reviews.
  const { _avg } = await prisma.review.aggregate({ where: { carId: data.carId }, _avg: { rating: true } });
  if (_avg.rating) await prisma.car.update({ where: { id: data.carId }, data: { rating: Math.round(_avg.rating * 10) / 10 } });
  return { id: review.id, rating: review.rating, text: review.text, userId: user.id, userName: user.name, createdAt: review.createdAt.toISOString() };
}
