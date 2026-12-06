// Booking rules, used by both /api/bookings Route Handlers and the booking Server Actions.
//   USER  : creates bookings, sees only their own, can cancel their own pending booking
//   OWNER : also sees and updates bookings for the cars they listed
//   ADMIN : sees and updates every booking

import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma";
import { AppError, forbidden, isObjectId, notFound } from "../errors";
import { bookingCarInclude, toBooking, toDeal } from "../mappers";
import { calculatePrice, daysBetween, findPromo } from "../pricing";
import { bookingSchema, bookingStatusSchema, BOOKING_STATUSES } from "../validation";
import type { Booking, BookingStatus, SessionUser } from "../types";

const MAX_DAYS = 30;

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function newRef(): string {
  return `SF-${randomBytes(4).toString("hex").toUpperCase().slice(0, 6)}`;
}

/** Which bookings a user may see. */
function visibleTo(user: SessionUser): Prisma.BookingWhereInput {
  if (user.role === "ADMIN") return {};
  if (user.role === "OWNER") return { OR: [{ userId: user.id }, { car: { ownerId: user.id } }] };
  return { userId: user.id };
}

export async function listBookings(user: SessionUser, params: Record<string, string> = {}): Promise<Booking[]> {
  const where: Prisma.BookingWhereInput = { ...visibleTo(user) };
  if (params.status) {
    if (!(BOOKING_STATUSES as readonly string[]).includes(params.status)) throw new AppError(400, "Unknown status filter.");
    where.status = params.status as BookingStatus;
  }
  // ?mine=true limits an owner/admin to the bookings they made themselves.
  if (params.mine === "true") where.userId = user.id;
  const rows = await prisma.booking.findMany({ where, include: bookingCarInclude, orderBy: { createdAt: "desc" } });
  return rows.map(toBooking);
}

/** Loads one booking and checks the user may see it (404 if missing, 403 if it is someone else's). */
export async function getBookingFor(user: SessionUser, id: string) {
  if (!isObjectId(id)) throw notFound("Booking");
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { car: { select: { name: true, image: true, ownerId: true, city: true, type: true } } },
  });
  if (!booking) throw notFound("Booking");
  const allowed = user.role === "ADMIN" || booking.userId === user.id || (user.role === "OWNER" && booking.car.ownerId === user.id);
  if (!allowed) throw forbidden();
  return booking;
}

export async function createBooking(user: SessionUser, input: unknown): Promise<Booking> {
  const data = bookingSchema.parse(input);

  // Dates
  if (data.pickupDate < todayISO()) throw new AppError(400, "Pickup date cannot be in the past.");
  const days = daysBetween(data.pickupDate, data.returnDate);
  if (days < 1) throw new AppError(400, "Return date must be after the pickup date.");
  if (days > MAX_DAYS) throw new AppError(400, `You can book up to ${MAX_DAYS} days at a time.`);

  // Car
  const car = await prisma.car.findUnique({ where: { id: data.carId } });
  if (!car) throw notFound("Car");
  if (!car.available) throw new AppError(409, "This car is booked out right now.");
  if (car.ownerId === user.id) throw new AppError(400, "You cannot book a car you listed yourself.");

  // No overlapping active booking for the same car
  const clash = await prisma.booking.findFirst({
    where: {
      carId: car.id,
      status: { in: ["Pending", "Confirmed"] },
      pickupDate: { lt: data.returnDate },
      returnDate: { gt: data.pickupDate },
    },
  });
  if (clash) throw new AppError(409, `This car is already booked from ${clash.pickupDate} to ${clash.returnDate}. Choose other dates.`);

  // Price is always worked out on the server — the browser's total is never trusted.
  const deals = (await prisma.deal.findMany({ where: { active: true } })).map(toDeal);
  const promo = findPromo(data.promoCode, deals, car, days);
  if (promo.error) throw new AppError(400, promo.error);
  const price = calculatePrice(car, days, data.withDriver, data.insurance, promo.deal);

  const booking = await prisma.booking.create({
    data: {
      ref: newRef(),
      userId: user.id,
      carId: car.id,
      customerName: data.customerName,
      phone: data.phone,
      email: data.email,
      city: data.city,
      pickupDate: data.pickupDate,
      returnDate: data.returnDate,
      days,
      withDriver: data.withDriver,
      insurance: data.insurance,
      promoCode: promo.deal?.code ?? "",
      total: price.total,
      status: "Pending",
    },
    include: bookingCarInclude,
  });
  return toBooking(booking);
}

export async function updateBookingStatus(user: SessionUser, id: string, input: unknown): Promise<Booking> {
  const { status } = bookingStatusSchema.parse(input);
  const booking = await getBookingFor(user, id); // 404 / 403 checks

  const isStaff = user.role === "ADMIN" || (user.role === "OWNER" && booking.car.ownerId === user.id);
  if (!isStaff) {
    // A customer may only cancel their own booking while it is still pending.
    if (status !== "Cancelled") throw forbidden();
    if (booking.status !== "Pending") throw new AppError(400, "Only pending bookings can be cancelled. Please call us.");
  }

  const updated = await prisma.booking.update({ where: { id }, data: { status }, include: bookingCarInclude });
  // A completed booking counts as a trip for the car.
  if (status === "Completed" && booking.status !== "Completed") {
    await prisma.car.update({ where: { id: booking.carId }, data: { trips: { increment: 1 } } });
  }
  return toBooking(updated);
}

export async function deleteBooking(user: SessionUser, id: string): Promise<void> {
  if (user.role !== "ADMIN") throw forbidden();
  if (!isObjectId(id)) throw notFound("Booking");
  const found = await prisma.booking.findUnique({ where: { id }, select: { id: true } });
  if (!found) throw notFound("Booking");
  await prisma.booking.delete({ where: { id } });
}
