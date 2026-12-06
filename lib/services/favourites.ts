// Saved cars: the many-to-many User.favourites ↔ Car.favouritedBy relation.

import { prisma } from "../prisma";
import { isObjectId, notFound } from "../errors";
import type { SessionUser } from "../types";

export async function toggleFavourite(user: SessionUser, carId: unknown): Promise<{ saved: boolean }> {
  if (typeof carId !== "string" || !isObjectId(carId)) throw notFound("Car");
  const car = await prisma.car.findUnique({ where: { id: carId }, select: { id: true } });
  if (!car) throw notFound("Car");
  const me = await prisma.user.findUnique({ where: { id: user.id }, select: { favouriteIds: true } });
  const saved = me?.favouriteIds.includes(carId) ?? false;
  await prisma.user.update({
    where: { id: user.id },
    data: { favourites: saved ? { disconnect: { id: carId } } : { connect: { id: carId } } },
  });
  return { saved: !saved };
}
