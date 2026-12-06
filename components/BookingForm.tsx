"use client";

// Client Component: a form with controlled inputs (useState), validation in
// event handlers and a live price total. Submitting calls the createBookingAction
// Server Action, which checks the session, validates again and works out the real
// price on the server before saving the booking in MongoDB.

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import { BadgeCheck, CalendarDays, ShieldCheck, UserRound } from "lucide-react";
import { CITIES } from "@/lib/constants";
import type { Booking, Car } from "@/lib/types";
import {
  DRIVER_PER_DAY,
  INSURANCE_PER_DAY,
  calculatePrice,
  daysBetween,
  findPromo,
  formatPKR,
} from "@/lib/pricing";
import { createBookingAction } from "@/app/actions/bookings";
import { useRentalStore } from "./providers/RentalStore";
import FormField, { inputClass } from "./FormField";
import Button from "./Button";
import Modal from "./Modal";
import Confetti from "./Confetti";
import CountUp from "./CountUp";
import DigitalKey from "./DigitalKey";

interface BookingFormProps {
  car: Car;
}

interface FormValues {
  name: string;
  phone: string;
  email: string;
  city: string;
  pickupDate: string;
  returnDate: string;
  withDriver: boolean;
  insurance: boolean;
  promoCode: string;
  agree: boolean;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const MAX_DAYS = 30;

function todayISO(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export default function BookingForm({ car: serverCar }: BookingFormProps) {
  const { getCar, deals, user } = useRentalStore();
  // Use the store's copy so price/discount/availability changes made in the admin page apply.
  const car = getCar(serverCar.id) ?? serverCar;

  const [values, setValues] = useState<FormValues>({
    name: user?.name ?? "",
    phone: "",
    email: user?.email ?? "",
    city: car.city,
    pickupDate: "",
    returnDate: "",
    withDriver: false,
    insurance: true,
    promoCode: "",
    agree: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [serverError, setServerError] = useState("");
  const [saving, startSaving] = useTransition();

  const days = daysBetween(values.pickupDate, values.returnDate);
  const promo = findPromo(values.promoCode, deals, car, days);
  const price = calculatePrice(car, Math.max(days, 1), values.withDriver, values.insurance, promo.deal);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    // Clear the error for a field as soon as the user edits it.
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(v: FormValues): FormErrors {
    const e: FormErrors = {};
    const today = todayISO();

    if (!v.name.trim()) e.name = "Please enter your full name.";
    else if (!/^[A-Za-z\s.'-]{3,}$/.test(v.name.trim())) e.name = "Name should have at least 3 letters.";

    if (!v.phone.trim()) e.phone = "Please enter your phone number.";
    else if (!/^03\d{2}-?\d{7}$/.test(v.phone.trim())) e.phone = "Use a Pakistani mobile number like 0300-1234567.";

    if (!v.email.trim()) e.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";

    if (!v.city) e.city = "Choose a pickup city.";

    if (!v.pickupDate) e.pickupDate = "Choose a pickup date.";
    else if (v.pickupDate < today) e.pickupDate = "Pickup date cannot be in the past.";

    if (!v.returnDate) e.returnDate = "Choose a return date.";
    else if (v.pickupDate && v.returnDate <= v.pickupDate) e.returnDate = "Return date must be after the pickup date.";
    else if (daysBetween(v.pickupDate, v.returnDate) > MAX_DAYS)
      e.returnDate = `You can book up to ${MAX_DAYS} days at a time.`;

    if (v.promoCode.trim() && promo.error) e.promoCode = promo.error;
    if (!v.agree) e.agree = "Please accept the rental terms.";
    return e;
  }

  function handleBlur(key: keyof FormValues) {
    const fieldError = validate(values)[key];
    setErrors((e) => ({ ...e, [key]: fieldError }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      const firstKey = Object.keys(found).find((k) => found[k as keyof FormValues]);
      if (firstKey) document.getElementById(`bf-${firstKey}`)?.focus();
      return;
    }

    // Only the choices are sent. The server checks them again and calculates the total itself.
    setServerError("");
    startSaving(async () => {
      const result = await createBookingAction({
        carId: car.id,
        customerName: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        city: values.city,
        pickupDate: values.pickupDate,
        returnDate: values.returnDate,
        withDriver: values.withDriver,
        insurance: values.insurance,
        promoCode: promo.deal ? promo.deal.code : "",
      });
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      setConfirmed(result.data);
      setValues((v) => ({ ...v, pickupDate: "", returnDate: "", promoCode: "", agree: false }));
    });
  }

  const invalid = (key: keyof FormValues) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `bf-${key}-error` : undefined,
  });

  if (!user) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
        <p className="font-display text-3xl font-extrabold tracking-tight">
          {formatPKR(price.dailyRate)}
          <span className="text-base font-medium text-ink/55"> /day</span>
        </p>
        <p className="mt-3 text-ink/65">Log in or create a free account to book this car. Your bookings are saved to your account.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button href={`/login?callbackUrl=/cars/${car.id}`}>Log in to book</Button>
          <Button href="/register" variant="secondary">
            Create account
          </Button>
        </div>
      </div>
    );
  }

  if (!car.available) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
        <p className="font-display text-xl font-extrabold">Currently booked out</p>
        <p className="mt-2 text-ink/65">
          This car is not available right now. Save it to your list and check again later, or pick a similar car.
        </p>
        <Button href={`/cars?type=${car.type}`} variant="dark" className="mt-5 w-full">
          See other {car.type} cars
        </Button>
      </div>
    );
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-ink/10 bg-white p-5 shadow-xl shadow-ink/5 sm:p-6"
        aria-label={`Book ${car.name}`}
      >
        <div className="flex items-end justify-between gap-3 border-b border-ink/10 pb-4">
          <div>
            {car.discount > 0 && (
              <p className="text-sm text-ink/45">
                <span className="line-through">{formatPKR(car.pricePerDay)}</span>
                <span className="ml-2 rounded-full bg-hot px-2 py-0.5 text-xs font-bold text-white">
                  {car.discount}% OFF
                </span>
              </p>
            )}
            <p className="font-display text-3xl font-extrabold tracking-tight">
              {formatPKR(price.dailyRate)}
              <span className="text-base font-medium text-ink/55"> /day</span>
            </p>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold text-emerald-700">
            <BadgeCheck className="h-4 w-4" /> Available
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <FormField id="bf-pickupDate" label="Pickup date" error={errors.pickupDate}>
            <input
              id="bf-pickupDate"
              type="date"
              value={values.pickupDate}
              onChange={(e) => update("pickupDate", e.target.value)}
              onBlur={() => handleBlur("pickupDate")}
              className={inputClass}
              {...invalid("pickupDate")}
            />
          </FormField>
          <FormField id="bf-returnDate" label="Return date" error={errors.returnDate}>
            <input
              id="bf-returnDate"
              type="date"
              value={values.returnDate}
              min={values.pickupDate || undefined}
              onChange={(e) => update("returnDate", e.target.value)}
              onBlur={() => handleBlur("returnDate")}
              className={inputClass}
              {...invalid("returnDate")}
            />
          </FormField>
          <FormField id="bf-name" label="Full name" error={errors.name} className="sm:col-span-2">
            <input
              id="bf-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ali Raza"
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              onBlur={() => handleBlur("name")}
              className={inputClass}
              {...invalid("name")}
            />
          </FormField>
          <FormField id="bf-phone" label="Phone" error={errors.phone}>
            <input
              id="bf-phone"
              type="tel"
              autoComplete="tel"
              placeholder="0300-1234567"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              onBlur={() => handleBlur("phone")}
              className={inputClass}
              {...invalid("phone")}
            />
          </FormField>
          <FormField id="bf-email" label="Email" error={errors.email}>
            <input
              id="bf-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              className={inputClass}
              {...invalid("email")}
            />
          </FormField>
          <FormField id="bf-city" label="Pickup city" error={errors.city}>
            <select
              id="bf-city"
              value={values.city}
              onChange={(e) => update("city", e.target.value)}
              className={inputClass}
              {...invalid("city")}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            id="bf-promoCode"
            label="Promo code (optional)"
            error={errors.promoCode}
            hint="Try WEEKEND15 or FIRST10"
          >
            <input
              id="bf-promoCode"
              type="text"
              placeholder="WEEKEND15"
              value={values.promoCode}
              onChange={(e) => update("promoCode", e.target.value.toUpperCase())}
              onBlur={() => handleBlur("promoCode")}
              className={`${inputClass} font-mono uppercase`}
              {...invalid("promoCode")}
            />
          </FormField>
        </div>

        <fieldset className="mt-5 space-y-2.5">
          <legend className="sr-only">Extras</legend>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink/10 p-3.5 hover:bg-mist/60">
            <span className="flex items-center gap-3 text-sm">
              <UserRound className="h-5 w-5 text-brand-600" />
              <span>
                <span className="block font-semibold">Add a driver</span>
                <span className="text-ink/55">{formatPKR(DRIVER_PER_DAY)} per day</span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={values.withDriver}
              onChange={(e) => update("withDriver", e.target.checked)}
              className="h-5 w-5 accent-accent"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink/10 p-3.5 hover:bg-mist/60">
            <span className="flex items-center gap-3 text-sm">
              <ShieldCheck className="h-5 w-5 text-brand-600" />
              <span>
                <span className="block font-semibold">Full insurance</span>
                <span className="text-ink/55">{formatPKR(INSURANCE_PER_DAY)} per day</span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={values.insurance}
              onChange={(e) => update("insurance", e.target.checked)}
              className="h-5 w-5 accent-accent"
            />
          </label>
        </fieldset>

        {/* Live price summary */}
        <div className="mt-5 rounded-2xl bg-mist p-4 text-sm" aria-live="polite">
          <p className="mb-3 flex items-center gap-2 font-semibold">
            <CalendarDays className="h-4 w-4 text-brand-700" />
            {days > 0 ? `${days} day${days > 1 ? "s" : ""} rental` : "Choose dates to see your total"}
          </p>
          <dl className="space-y-1.5">
            <div className="flex justify-between">
              <dt className="text-ink/65">
                {formatPKR(price.dailyRate)} × {price.days} day{price.days > 1 ? "s" : ""}
              </dt>
              <dd>{formatPKR(price.rentalCost)}</dd>
            </div>
            {price.carSavings > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Car discount ({car.discount}%)</dt>
                <dd>saved {formatPKR(price.carSavings)}</dd>
              </div>
            )}
            {promo.deal && (
              <div className="flex justify-between text-emerald-700">
                <dt>
                  Promo {promo.deal.code} (−{promo.deal.discountPercent}%)
                </dt>
                <dd>−{formatPKR(price.promoSavings)}</dd>
              </div>
            )}
            {values.withDriver && (
              <div className="flex justify-between">
                <dt className="text-ink/65">Driver</dt>
                <dd>{formatPKR(price.driverCost)}</dd>
              </div>
            )}
            {values.insurance && (
              <div className="flex justify-between">
                <dt className="text-ink/65">Insurance</dt>
                <dd>{formatPKR(price.insuranceCost)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-extrabold">
              <dt>Total</dt>
              <dd className="font-display text-brand-700">
                <CountUp value={price.total} format={formatPKR} duration={600} />
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-4">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              id="bf-agree"
              type="checkbox"
              checked={values.agree}
              onChange={(e) => update("agree", e.target.checked)}
              className="mt-0.5 h-4.5 w-4.5 accent-accent"
              {...invalid("agree")}
            />
            <span>I have a valid driving licence and accept the rental terms.</span>
          </label>
          {errors.agree && (
            <p id="bf-agree-error" role="alert" className="mt-1.5 text-sm font-medium text-red-600">
              {errors.agree}
            </p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={saving}>
          {saving ? (
            "Booking…"
          ) : (
            <>
              Book now · <CountUp value={price.total} format={formatPKR} duration={600} />
            </>
          )}
        </Button>
        <p className="mt-3 text-center text-xs text-ink/50">No payment now. Pay at pickup.</p>
      </form>

      <Modal open={confirmed !== null} title="Booking received!" onClose={() => setConfirmed(null)}>
        {confirmed && (
          <div className="relative text-center">
            <Confetti />
            <DigitalKey booking={confirmed} />
            <p className="mt-4 text-ink/70">
              Thanks {confirmed.customerName.split(" ")[0]}! Your request for the <strong>{confirmed.carName}</strong>{" "}
              has been sent. We will call you on {confirmed.phone} to confirm.
            </p>
            <dl className="mt-5 space-y-2 rounded-2xl bg-mist p-4 text-left text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/60">Reference</dt>
                <dd className="font-mono font-bold">{confirmed.ref}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/60">Dates</dt>
                <dd>
                  {confirmed.pickupDate} → {confirmed.returnDate}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/60">Pickup</dt>
                <dd>{confirmed.city}</dd>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-2 font-bold">
                <dt>Total</dt>
                <dd className="text-brand-700">{formatPKR(confirmed.total)}</dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button variant="secondary" onClick={() => setConfirmed(null)}>
                Close
              </Button>
              <Button href={`/dashboard/bookings/${confirmed.id}`}>View booking</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
