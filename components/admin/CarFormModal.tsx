"use client";

// Client Component: add/edit car form with controlled inputs, validation and a
// picture upload (resized in the browser, then sent to POST /api/uploads).
// Saving goes through a Server Action passed in as onSave, which validates again.

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { CAR_TYPES, CITIES } from "@/lib/constants";
import type { Car, CarType, FuelType, GalleryImage, Transmission } from "@/lib/types";
import { checkImageFile, uploadImage } from "@/lib/imageUpload";
import Modal from "../Modal";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";
import CarImage from "../CarImage";
import GalleryEditor from "./GalleryEditor";

interface CarFormModalProps {
  open: boolean;
  /** The car being edited, or null when adding a new one. */
  car: Car | null;
  onClose: () => void;
  /** Saves the car; resolves to an error message, or null when it worked. */
  onSave: (car: Car) => Promise<string | null>;
  /** Only admins can put a car on the home page. */
  canFeature?: boolean;
}

interface CarFormValues {
  name: string;
  brand: string;
  model: string;
  year: string;
  type: CarType;
  city: string;
  pricePerDay: string;
  discount: string;
  seats: string;
  transmission: Transmission;
  fuel: FuelType;
  available: boolean;
  featured: boolean;
  image: string;
  gallery: GalleryImage[];
  description: string;
  features: string;
}

type CarFormErrors = Partial<Record<keyof CarFormValues, string>>;

function toValues(car: Car | null): CarFormValues {
  return {
    name: car?.name ?? "",
    brand: car?.brand ?? "",
    model: car?.model ?? "",
    year: car ? String(car.year) : "2024",
    type: car?.type ?? "Sedan",
    city: car?.city ?? CITIES[0],
    pricePerDay: car ? String(car.pricePerDay) : "",
    discount: car ? String(car.discount) : "0",
    seats: car ? String(car.seats) : "5",
    transmission: car?.transmission ?? "Automatic",
    fuel: car?.fuel ?? "Petrol",
    available: car?.available ?? true,
    featured: car?.featured ?? false,
    image: car?.image ?? "",
    gallery: car?.gallery ?? [],
    description: car?.description ?? "",
    features: car?.features.join(", ") ?? "",
  };
}

export default function CarFormModal({ open, car, onClose, onSave, canFeature = true }: CarFormModalProps) {
  const [values, setValues] = useState<CarFormValues>(() => toValues(car));
  const [errors, setErrors] = useState<CarFormErrors>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function update<K extends keyof CarFormValues>(key: K, value: CarFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) {
      setErrors((e) => ({ ...e, image: problem }));
      return;
    }
    setUploading(true);
    try {
      update("image", await uploadImage(file));
    } catch (err) {
      setErrors((e) => ({ ...e, image: (err as Error).message }));
    } finally {
      setUploading(false);
    }
  }

  function validate(v: CarFormValues): CarFormErrors {
    const e: CarFormErrors = {};
    const year = Number(v.year);
    const price = Number(v.pricePerDay);
    const discount = Number(v.discount);
    const seats = Number(v.seats);
    if (v.name.trim().length < 2) e.name = "Enter the car name.";
    if (!v.brand.trim()) e.brand = "Enter the brand.";
    if (!v.model.trim()) e.model = "Enter the model / trim.";
    if (!Number.isInteger(year) || year < 2000 || year > 2027) e.year = "Year must be between 2000 and 2027.";
    if (!price || price < 1000) e.pricePerDay = "Price must be at least Rs 1,000.";
    if (!Number.isInteger(discount) || discount < 0 || discount > 90) e.discount = "Discount must be 0–90%.";
    if (!Number.isInteger(seats) || seats < 2 || seats > 15) e.seats = "Seats must be 2–15.";
    if (!v.image) e.image = "Upload a picture or paste an image link.";
    else if (!/^(\/images\/|\/api\/uploads\/|https:\/\/)\S+$/.test(v.image)) e.image = "Image link must start with https://";
    if (v.description.trim().length < 20) e.description = "Write at least 20 characters.";
    return e;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setFormError("");
    const problem = await onSave({
      id: car?.id ?? "",
      name: values.name.trim(),
      brand: values.brand.trim(),
      model: values.model.trim(),
      year: Number(values.year),
      type: values.type,
      image: values.image,
      gallery: values.gallery,
      featured: values.featured,
      pricePerDay: Number(values.pricePerDay),
      discount: Number(values.discount),
      seats: Number(values.seats),
      transmission: values.transmission,
      fuel: values.fuel,
      city: values.city,
      rating: car?.rating ?? 5,
      trips: car?.trips ?? 0,
      available: values.available,
      description: values.description.trim(),
      features: values.features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
    });
    setSaving(false);
    if (problem) setFormError(problem);
  }

  const err = (key: keyof CarFormValues) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `car-${key}-error` : undefined,
  });

  return (
    <Modal open={open} title={car ? `Edit ${car.name}` : "Add a new car"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        {/* Picture upload */}
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-semibold">Cover picture (shown on cards)</p>
          <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
            <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-ink/15 bg-mist">
              {values.image ? (
                <CarImage src={values.image} alt="Preview of the car picture" sizes="220px" />
              ) : (
                <ImagePlus className="h-8 w-8 text-ink/30" />
              )}
            </div>
            <div className="space-y-3">
              <label className="cta-accent inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold">
                <Upload className="h-4 w-4" />
                {uploading ? "Processing…" : "Upload from computer"}
                <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
              </label>
              <input
                id="car-image"
                type="url"
                placeholder="…or paste an image link (https://)"
                value={values.image.startsWith("/api/uploads/") ? "" : values.image}
                onChange={(e) => update("image", e.target.value)}
                className={inputClass}
                aria-label="Image link"
                {...err("image")}
              />
              {errors.image && (
                <p id="car-image-error" role="alert" className="text-sm font-medium text-red-600">
                  {errors.image}
                </p>
              )}
            </div>
          </div>
        </div>

        <FormField id="car-name" label="Display name" error={errors.name}>
          <input id="car-name" className={inputClass} value={values.name} onChange={(e) => update("name", e.target.value)} placeholder="Suzuki Swift" {...err("name")} />
        </FormField>
        <FormField id="car-brand" label="Brand" error={errors.brand}>
          <input id="car-brand" className={inputClass} value={values.brand} onChange={(e) => update("brand", e.target.value)} placeholder="Suzuki" {...err("brand")} />
        </FormField>
        <FormField id="car-model" label="Model / trim" error={errors.model}>
          <input id="car-model" className={inputClass} value={values.model} onChange={(e) => update("model", e.target.value)} placeholder="Swift GLX CVT" {...err("model")} />
        </FormField>
        <FormField id="car-year" label="Year" error={errors.year}>
          <input id="car-year" type="number" className={inputClass} value={values.year} onChange={(e) => update("year", e.target.value)} {...err("year")} />
        </FormField>
        <FormField id="car-type" label="Type">
          <select id="car-type" className={inputClass} value={values.type} onChange={(e) => update("type", e.target.value as CarType)}>
            {CAR_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </FormField>
        <FormField id="car-city" label="City">
          <select id="car-city" className={inputClass} value={values.city} onChange={(e) => update("city", e.target.value)}>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </FormField>
        <FormField id="car-pricePerDay" label="Price per day (Rs)" error={errors.pricePerDay}>
          <input id="car-pricePerDay" type="number" min={0} className={inputClass} value={values.pricePerDay} onChange={(e) => update("pricePerDay", e.target.value)} placeholder="9000" {...err("pricePerDay")} />
        </FormField>
        <FormField id="car-discount" label="Discount (%)" error={errors.discount} hint="0 = no discount">
          <input id="car-discount" type="number" min={0} max={90} className={inputClass} value={values.discount} onChange={(e) => update("discount", e.target.value)} {...err("discount")} />
        </FormField>
        <FormField id="car-seats" label="Seats" error={errors.seats}>
          <input id="car-seats" type="number" className={inputClass} value={values.seats} onChange={(e) => update("seats", e.target.value)} {...err("seats")} />
        </FormField>
        <FormField id="car-transmission" label="Gearbox">
          <select id="car-transmission" className={inputClass} value={values.transmission} onChange={(e) => update("transmission", e.target.value as Transmission)}>
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </FormField>
        <FormField id="car-fuel" label="Fuel">
          <select id="car-fuel" className={inputClass} value={values.fuel} onChange={(e) => update("fuel", e.target.value as FuelType)}>
            <option>Petrol</option>
            <option>Diesel</option>
            <option>Hybrid</option>
            <option>Electric</option>
          </select>
        </FormField>
        <label className="flex items-center gap-3 self-end rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold">
          <input type="checkbox" checked={values.available} onChange={(e) => update("available", e.target.checked)} className="h-5 w-5 accent-accent" />
          Available for rent
        </label>
        {canFeature && (
          <label className="flex items-center gap-3 rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold sm:col-span-2">
            <input type="checkbox" checked={values.featured} onChange={(e) => update("featured", e.target.checked)} className="h-5 w-5 accent-accent" />
            Featured on home page (slideshow + &quot;Popular right now&quot;)
          </label>
        )}
        <FormField id="car-description" label="Description" error={errors.description} hint="Shown on the car page. Press Enter for a new paragraph." className="sm:col-span-2">
          <textarea id="car-description" rows={5} className={`${inputClass} h-auto py-3`} value={values.description} onChange={(e) => update("description", e.target.value)} {...err("description")} />
        </FormField>
        <FormField id="car-features" label="Features" hint="Separate with commas, e.g. AC, Bluetooth, Reverse camera" className="sm:col-span-2">
          <input id="car-features" className={inputClass} value={values.features} onChange={(e) => update("features", e.target.value)} />
        </FormField>

        <div className="sm:col-span-2">
          <GalleryEditor images={values.gallery} onChange={(gallery) => update("gallery", gallery)} />
        </div>

        {formError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2">
            {formError}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t border-ink/10 pt-4 sm:col-span-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={uploading || saving}>
            {saving ? "Saving…" : car ? "Save changes" : "Add car"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
