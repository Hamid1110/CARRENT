// Car rules, used by both /api/cars Route Handlers and the car Server Actions.

import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../prisma";
import { AppError, forbidden, isObjectId, notFound } from "../errors";
import { toCar } from "../mappers";
import { carPatchSchema, carQuerySchema, carSchema, onlySent } from "../validation";
import type { Car, SessionUser } from "../types";

/** Admins manage every car; owners only the cars they listed. */
export function canManageCar(user: SessionUser, car: { ownerId: string | null }): boolean {
  return user.role === "ADMIN" || (user.role === "OWNER" && car.ownerId === user.id);
}

/** GET /api/cars — search, filter, sort and paginate. */
export async function listCars(params: Record<string, string>) {
  const q = carQuerySchema.parse(params);
  const where: Prisma.CarWhereInput = {};
  if (q.q) {
    where.OR = ["name", "brand", "model", "city"].map((field) => ({ [field]: { contains: q.q, mode: "insensitive" } }));
  }
  if (q.type) where.type = q.type;
  if (q.city) where.city = { equals: q.city, mode: "insensitive" };
  if (q.available) where.available = q.available === "true";
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.pricePerDay = { gte: q.minPrice, lte: q.maxPrice };
  }
  const orderBy: Prisma.CarOrderByWithRelationInput =
    q.sort === "price-asc" ? { pricePerDay: "asc" } : q.sort === "price-desc" ? { pricePerDay: "desc" } : q.sort === "newest" ? { createdAt: "desc" } : { rating: "desc" };

  const [total, rows] = await Promise.all([
    prisma.car.count({ where }),
    prisma.car.findMany({ where, orderBy, skip: (q.page - 1) * q.limit, take: q.limit }),
  ]);
  return { cars: rows.map(toCar), page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) };
}

export async function getCar(id: string): Promise<Car> {
  if (!isObjectId(id)) throw notFound("Car");
  const car = await prisma.car.findUnique({ where: { id } });
  if (!car) throw notFound("Car");
  return toCar(car);
}

export async function createCar(user: SessionUser, input: unknown): Promise<Car> {
  if (user.role !== "ADMIN" && user.role !== "OWNER") throw forbidden();
  const data = carSchema.parse(input);
  const car = await prisma.car.create({
    data: {
      ...data,
      // Owners' cars are linked to them; only admins can put a car on the home page.
      ownerId: user.role === "OWNER" ? user.id : null,
      featured: user.role === "ADMIN" ? data.featured : false,
      rating: 5,
      trips: 0,
    },
  });
  return toCar(car);
}

export async function updateCar(user: SessionUser, id: string, input: unknown): Promise<Car> {
  if (!isObjectId(id)) throw notFound("Car");
  const existing = await prisma.car.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) throw notFound("Car");
  if (!canManageCar(user, existing)) throw forbidden();
  const data: Partial<z.infer<typeof carPatchSchema>> = onlySent(carPatchSchema.parse(input), input);
  if (Object.keys(data).length === 0) throw new AppError(400, "Send at least one field to change.");
  if (user.role !== "ADMIN") delete data.featured;
  const car = await prisma.car.update({ where: { id }, data });
  return toCar(car);
}

export async function deleteCar(user: SessionUser, id: string): Promise<void> {
  if (!isObjectId(id)) throw notFound("Car");
  const existing = await prisma.car.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) throw notFound("Car");
  if (!canManageCar(user, existing)) throw forbidden();
  // Remove the car from everyone's saved list, then delete it (its bookings and reviews cascade).
  const fans = await prisma.user.findMany({ where: { favouriteIds: { has: id } }, select: { id: true, favouriteIds: true } });
  await prisma.$transaction([
    ...fans.map((f) => prisma.user.update({ where: { id: f.id }, data: { favouriteIds: f.favouriteIds.filter((x) => x !== id) } })),
    prisma.booking.deleteMany({ where: { carId: id } }),
    prisma.review.deleteMany({ where: { carId: id } }),
    prisma.car.delete({ where: { id } }),
  ]);
}
