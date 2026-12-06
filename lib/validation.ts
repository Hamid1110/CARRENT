// Zod schemas: every form and API body is checked on the server with these,
// whatever the browser already checked.

import { z } from "zod";

export const CAR_TYPES = ["Economy", "Sedan", "SUV", "Luxury", "Sports", "Electric", "Pickup"] as const;
export const TRANSMISSIONS = ["Automatic", "Manual"] as const;
export const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"] as const;
export const BOOKING_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"] as const;
export const ROLES = ["USER", "OWNER", "ADMIN"] as const;
export const TERRAINS = ["Motorway", "Highway", "Mountain"] as const;
export const GALLERY_LABELS = ["Front", "Side", "Rear", "Interior", "Dashboard", "Seats", "Boot", "Wheels", "Instruments"] as const;

const email = z.string().trim().toLowerCase().min(1, "Please enter your email.").email("Please enter a valid email address.");

/** A picture is either a file in /images, an uploaded file (/api/uploads/<id>) or an https link. */
const imageSrc = z
  .string()
  .trim()
  .min(1, "Upload a picture or paste an image link.")
  .regex(/^(\/images\/[\w./-]+|\/api\/uploads\/[a-f\d]{24}|https:\/\/\S+)$/i, "Image must be an uploaded picture or an https:// link.");

// ---------- Auth ----------

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Name should have at least 3 letters.").max(60, "Name is too long."),
    email,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password is too long.")
      .regex(/[A-Za-z]/, "Password needs at least one letter.")
      .regex(/\d/, "Password needs at least one number."),
    confirm: z.string().min(1, "Please confirm your password."),
    accountType: z.enum(["USER", "OWNER"], { message: "Choose an account type." }).default("USER"),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password."),
});

// ---------- Cars ----------

export const carSchema = z.object({
  name: z.string().trim().min(2, "Enter the car name.").max(60),
  brand: z.string().trim().min(1, "Enter the brand.").max(40),
  model: z.string().trim().min(1, "Enter the model / trim.").max(60),
  year: z.coerce.number().int().min(2000, "Year must be between 2000 and 2027.").max(2027, "Year must be between 2000 and 2027."),
  type: z.enum(CAR_TYPES, { message: "Choose a car type." }),
  image: imageSrc,
  gallery: z
    .array(z.object({ id: z.string().min(1).max(40), label: z.enum(GALLERY_LABELS), src: imageSrc }))
    .max(12, "You can have up to 12 gallery photos.")
    .default([]),
  featured: z.boolean().default(false),
  pricePerDay: z.coerce.number().int().min(1000, "Price must be at least Rs 1,000.").max(1_000_000, "Price is too high."),
  discount: z.coerce.number().int().min(0, "Discount must be 0–90%.").max(90, "Discount must be 0–90%.").default(0),
  seats: z.coerce.number().int().min(2, "Seats must be 2–15.").max(15, "Seats must be 2–15."),
  transmission: z.enum(TRANSMISSIONS),
  fuel: z.enum(FUELS),
  city: z.string().trim().min(2, "Choose a city.").max(40),
  available: z.boolean().default(true),
  description: z.string().trim().min(20, "Write at least 20 characters.").max(1000, "Description is too long."),
  features: z.array(z.string().trim().min(1).max(40)).max(15, "Up to 15 features.").default([]),
});
export type CarInput = z.infer<typeof carSchema>;

/** PATCH accepts any subset of the car fields. */
export const carPatchSchema = carSchema.partial();

/** Query string for GET /api/cars. */
export const carQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
  type: z.enum(CAR_TYPES, { message: "Unknown car type." }).optional(),
  city: z.string().trim().max(40).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  available: z.enum(["true", "false"]).optional(),
  sort: z.enum(["price-asc", "price-desc", "rating", "newest"]).default("rating"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ---------- Bookings ----------

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-31.");

export const bookingSchema = z.object({
  carId: z.string().regex(/^[a-f\d]{24}$/i, "Unknown car."),
  customerName: z
    .string()
    .trim()
    .min(1, "Please enter your full name.")
    .regex(/^[A-Za-z\s.'-]{3,60}$/, "Name should have at least 3 letters."),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .regex(/^03\d{2}-?\d{7}$/, "Use a Pakistani mobile number like 0300-1234567."),
  email,
  city: z.string().trim().min(2, "Choose a pickup city.").max(40),
  pickupDate: isoDate,
  returnDate: isoDate,
  withDriver: z.boolean().default(false),
  insurance: z.boolean().default(true),
  promoCode: z.string().trim().toUpperCase().max(20).default(""),
});
export type BookingInput = z.infer<typeof bookingSchema>;

export const bookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES, { message: "Status must be Pending, Confirmed, Completed or Cancelled." }),
});

// ---------- Deals, routes, settings ----------

export const dealSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters.").max(60),
  description: z.string().trim().min(10, "Write at least 10 characters.").max(300),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{4,12}$/, "Code must be 4–12 letters or numbers."),
  discountPercent: z.coerce.number().int().min(1, "Discount must be 1–80%.").max(80, "Discount must be 1–80%."),
  appliesTo: z.enum(["All", ...CAR_TYPES]),
  minDays: z.coerce.number().int().min(1, "Minimum days must be 1–30.").max(30, "Minimum days must be 1–30."),
  validUntil: isoDate,
  active: z.boolean().default(true),
});

export const routeSchema = z.object({
  from: z.string().trim().min(2, "Enter where the trip starts.").max(40),
  to: z.string().trim().min(2, "Enter the destination.").max(40),
  distanceKm: z.coerce.number().int().min(10, "Distance must be 10–3000 km.").max(3000, "Distance must be 10–3000 km."),
  hours: z.coerce.number().min(0.5, "Driving time must be 0.5–48 hours.").max(48, "Driving time must be 0.5–48 hours."),
  terrain: z.enum(TERRAINS),
  highlight: z.string().trim().min(5, "Write a short highlight.").max(120),
});

export const settingsSchema = z.object({
  heroEyebrow: z.string().trim().min(1, "Hero label is required.").max(60),
  heroTitle: z.string().trim().min(1, "Hero title is required.").max(60),
  heroHighlight: z.string().trim().max(40),
  heroSubtitle: z.string().trim().min(1, "Hero subtitle is required.").max(220),
  phone: z.string().trim().min(5, "Enter a phone number.").max(30),
  email,
  address: z.string().trim().min(5, "Enter an address.").max(120),
  hours: z.string().trim().min(2, "Enter opening hours.").max(60),
  announcementEnabled: z.boolean(),
  announcementText: z.string().trim().max(120),
  announcementLink: z.string().trim().max(120).regex(/^(\/\S*)?$/, "Link must start with / (a page on this site)."),
});

// ---------- Users, reviews, contact ----------

export const roleSchema = z.object({ role: z.enum(ROLES, { message: "Role must be USER, OWNER or ADMIN." }) });

export const reviewSchema = z.object({
  carId: z.string().regex(/^[a-f\d]{24}$/i, "Unknown car."),
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  text: z.string().trim().min(10, "Write at least 10 characters.").max(500, "Keep it under 500 characters."),
});

export const contactSchema = z.object({
  name: z.string().trim().min(3, "Please enter your name (at least 3 letters).").max(60),
  email,
  subject: z.string().trim().min(1, "Please choose a subject.").max(80),
  message: z.string().trim().min(15, "Message should be at least 15 characters.").max(1000),
});

/**
 * For PATCH: keep only the fields the client actually sent, so a schema default
 * (e.g. available = true) never overwrites a field that was left out.
 */
export function onlySent<T extends object>(parsed: T, input: unknown): Partial<T> {
  const sent = input && typeof input === "object" ? Object.keys(input) : [];
  return Object.fromEntries(Object.entries(parsed).filter(([key]) => sent.includes(key))) as Partial<T>;
}
