// Seed script: `npx prisma db seed`
// Wipes the database and fills it with demo data:
//   4 users (admin, owner, two customers), 24 cars, 5 deals, 8 road trips,
//   site settings, sample bookings, reviews and saved cars.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { cars } from "./seed-data/cars";
import { deals } from "./seed-data/deals";
import { routes } from "./seed-data/routes";
import { defaultSettings } from "../lib/constants";
import { calculatePrice, daysBetween } from "../lib/pricing";

const prisma = new PrismaClient();

/** yyyy-mm-dd, `offset` days from today. */
function day(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

async function main() {
  console.log("Clearing old data…");
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.upload.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.tripRoute.deleteMany();
  await prisma.siteSettings.deleteMany();

  console.log("Creating users…");
  // Passwords are hashed with bcrypt (cost 10). The plain text never reaches the database.
  const [admin, owner, ali, sara] = await Promise.all([
    prisma.user.create({
      data: { name: "Safar Admin", email: "admin@test.com", password: await bcrypt.hash("Admin@123", 10), role: "ADMIN" },
    }),
    prisma.user.create({
      data: { name: "Usman Host", email: "owner@test.com", password: await bcrypt.hash("Owner@123", 10), role: "OWNER", phone: "0321-5550001" },
    }),
    prisma.user.create({
      data: { name: "Ali Raza", email: "user@test.com", password: await bcrypt.hash("User@123", 10), role: "USER", phone: "0300-1234567" },
    }),
    prisma.user.create({
      data: { name: "Sara Khan", email: "user2@test.com", password: await bcrypt.hash("User@123", 10), role: "USER", phone: "0333-7654321" },
    }),
  ]);

  console.log(`Creating ${cars.length} cars…`);
  // The owner account hosts a few of the cars; the rest belong to Safar itself.
  const OWNER_CARS = ["fiat-500-2020", "hyundai-elantra-2023", "toyota-tacoma-2022", "nissan-juke-2021"];
  const carIdBySlug = new Map<string, string>();
  for (const car of cars) {
    const { id: slug, ...data } = car;
    const created = await prisma.car.create({
      data: { ...data, ownerId: OWNER_CARS.includes(slug) ? owner.id : null },
    });
    carIdBySlug.set(slug, created.id);
  }

  console.log("Creating deals, road trips and settings…");
  await prisma.deal.createMany({ data: deals.map((d) => ({ title: d.title, description: d.description, code: d.code, discountPercent: d.discountPercent, appliesTo: d.appliesTo, minDays: d.minDays, validUntil: d.validUntil, active: d.active })) });
  await prisma.tripRoute.createMany({ data: routes.map((r) => ({ from: r.from, to: r.to, distanceKm: r.distanceKm, hours: r.hours, terrain: r.terrain, highlight: r.highlight })) });
  await prisma.siteSettings.create({ data: { key: "site", ...defaultSettings } });

  console.log("Creating bookings, reviews and saved cars…");
  const sample: { user: typeof ali; slug: string; from: number; to: number; status: "Pending" | "Confirmed" | "Completed" | "Cancelled"; driver?: boolean }[] = [
    { user: ali, slug: "toyota-camry-2023", from: 3, to: 6, status: "Confirmed" },
    { user: ali, slug: "honda-crv-2022", from: 10, to: 15, status: "Pending", driver: true },
    { user: ali, slug: "fiat-500-2020", from: -20, to: -17, status: "Completed" },
    { user: sara, slug: "mercedes-gle-2022", from: 7, to: 9, status: "Pending" },
    { user: sara, slug: "hyundai-elantra-2023", from: 2, to: 4, status: "Confirmed" },
    { user: sara, slug: "nissan-juke-2021", from: -12, to: -8, status: "Cancelled" },
  ];
  let n = 0;
  for (const b of sample) {
    const carId = carIdBySlug.get(b.slug);
    const car = cars.find((c) => c.id === b.slug);
    if (!carId || !car) continue;
    const pickupDate = day(b.from);
    const returnDate = day(b.to);
    const days = daysBetween(pickupDate, returnDate);
    const price = calculatePrice(car, days, Boolean(b.driver), true);
    n += 1;
    await prisma.booking.create({
      data: {
        ref: `SF-SEED${String(n).padStart(2, "0")}`,
        userId: b.user.id,
        carId,
        customerName: b.user.name,
        phone: b.user.phone ?? "0300-0000000",
        email: b.user.email,
        city: car.city,
        pickupDate,
        returnDate,
        days,
        withDriver: Boolean(b.driver),
        insurance: true,
        total: price.total,
        status: b.status,
      },
    });
  }

  await prisma.review.createMany({
    data: [
      { userId: ali.id, carId: carIdBySlug.get("fiat-500-2020")!, rating: 5, text: "Tiny on fuel and easy to park in Lahore traffic. Picked up on time." },
      { userId: sara.id, carId: carIdBySlug.get("toyota-camry-2023")!, rating: 5, text: "Booked it for my brother's wedding. Spotless car and a very smooth drive." },
      { userId: ali.id, carId: carIdBySlug.get("honda-crv-2022")!, rating: 4, text: "Took it to Naran with the NORTH20 code. Comfortable and roomy for four." },
    ],
  });

  // Saved cars use the many-to-many relation (User.favourites ↔ Car.favouritedBy).
  await prisma.user.update({
    where: { id: ali.id },
    data: { favourites: { connect: ["toyota-camry-2023", "tesla-model3-2023"].map((s) => ({ id: carIdBySlug.get(s)! })) } },
  });

  await prisma.contactMessage.create({
    data: { name: "Bilal Ahmed", email: "bilal@example.com", subject: "Corporate rental", message: "Do you offer monthly rates for company cars in Islamabad?" },
  });

  const counts = await Promise.all([prisma.user.count(), prisma.car.count(), prisma.booking.count(), prisma.deal.count(), prisma.tripRoute.count()]);
  console.log(`Done: ${counts[0]} users, ${counts[1]} cars, ${counts[2]} bookings, ${counts[3]} deals, ${counts[4]} routes.`);
  console.log(`Admin: ${admin.email} / Admin@123 · Owner: ${owner.email} / Owner@123 · User: ${ali.email} / User@123`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
