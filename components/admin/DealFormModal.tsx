"use client";

// Client Component: add/edit a deal with controlled inputs and validation.

import { useState } from "react";
import type { FormEvent } from "react";
import { CAR_TYPES } from "@/lib/constants";
import type { CarType, Deal } from "@/lib/types";
import Modal from "../Modal";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";

interface DealFormModalProps {
  open: boolean;
  deal: Deal | null;
  existingCodes: string[];
  onClose: () => void;
  /** Saves the deal; resolves to an error message, or null when it worked. */
  onSave: (deal: Deal) => Promise<string | null>;
}

interface DealValues {
  title: string;
  description: string;
  code: string;
  discountPercent: string;
  appliesTo: CarType | "All";
  minDays: string;
  validUntil: string;
  active: boolean;
}

type DealErrors = Partial<Record<keyof DealValues, string>>;

export default function DealFormModal({ open, deal, existingCodes, onClose, onSave }: DealFormModalProps) {
  const [values, setValues] = useState<DealValues>({
    title: deal?.title ?? "",
    description: deal?.description ?? "",
    code: deal?.code ?? "",
    discountPercent: deal ? String(deal.discountPercent) : "10",
    appliesTo: deal?.appliesTo ?? "All",
    minDays: deal ? String(deal.minDays) : "1",
    validUntil: deal?.validUntil ?? "2026-12-31",
    active: deal?.active ?? true,
  });
  const [errors, setErrors] = useState<DealErrors>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function update<K extends keyof DealValues>(key: K, value: DealValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const e: DealErrors = {};
    const pct = Number(values.discountPercent);
    const minDays = Number(values.minDays);
    const code = values.code.trim().toUpperCase();
    if (values.title.trim().length < 3) e.title = "Enter a title.";
    if (values.description.trim().length < 10) e.description = "Write at least 10 characters.";
    if (!/^[A-Z0-9]{4,12}$/.test(code)) e.code = "4–12 letters or numbers, no spaces.";
    else if (existingCodes.includes(code) && code !== deal?.code) e.code = "This code is already used by another deal.";
    if (!Number.isInteger(pct) || pct < 1 || pct > 80) e.discountPercent = "Discount must be 1–80%.";
    if (!Number.isInteger(minDays) || minDays < 1 || minDays > 30) e.minDays = "Must be 1–30 days.";
    if (!values.validUntil) e.validUntil = "Choose an end date.";
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setSaving(true);
    setFormError("");
    const problem = await onSave({
      id: deal?.id ?? "",
      title: values.title.trim(),
      description: values.description.trim(),
      code,
      discountPercent: pct,
      appliesTo: values.appliesTo,
      minDays,
      validUntil: values.validUntil,
      active: values.active,
    });
    setSaving(false);
    if (problem) setFormError(problem);
  }

  const err = (key: keyof DealValues) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `deal-${key}-error` : undefined,
  });

  return (
    <Modal open={open} title={deal ? "Edit deal" : "New deal"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField id="deal-title" label="Title" error={errors.title} className="sm:col-span-2">
          <input id="deal-title" className={inputClass} value={values.title} onChange={(e) => update("title", e.target.value)} placeholder="Eid Special" {...err("title")} />
        </FormField>
        <FormField id="deal-description" label="Description" error={errors.description} className="sm:col-span-2">
          <textarea id="deal-description" rows={2} className={`${inputClass} h-auto py-3`} value={values.description} onChange={(e) => update("description", e.target.value)} {...err("description")} />
        </FormField>
        <FormField id="deal-code" label="Promo code" error={errors.code}>
          <input id="deal-code" className={`${inputClass} font-mono uppercase`} value={values.code} onChange={(e) => update("code", e.target.value.toUpperCase())} placeholder="EID20" {...err("code")} />
        </FormField>
        <FormField id="deal-discountPercent" label="Discount (%)" error={errors.discountPercent}>
          <input id="deal-discountPercent" type="number" className={inputClass} value={values.discountPercent} onChange={(e) => update("discountPercent", e.target.value)} {...err("discountPercent")} />
        </FormField>
        <FormField id="deal-appliesTo" label="Applies to">
          <select id="deal-appliesTo" className={inputClass} value={values.appliesTo} onChange={(e) => update("appliesTo", e.target.value as CarType | "All")}>
            <option value="All">All cars</option>
            {CAR_TYPES.map((t) => (
              <option key={t} value={t}>
                {t} only
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="deal-minDays" label="Minimum days" error={errors.minDays}>
          <input id="deal-minDays" type="number" className={inputClass} value={values.minDays} onChange={(e) => update("minDays", e.target.value)} {...err("minDays")} />
        </FormField>
        <FormField id="deal-validUntil" label="Valid until" error={errors.validUntil}>
          <input id="deal-validUntil" type="date" className={inputClass} value={values.validUntil} onChange={(e) => update("validUntil", e.target.value)} {...err("validUntil")} />
        </FormField>
        <label className="flex items-center gap-3 self-end rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold">
          <input type="checkbox" checked={values.active} onChange={(e) => update("active", e.target.checked)} className="h-5 w-5 accent-accent" />
          Show on website
        </label>
        {formError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2">
            {formError}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t border-ink/10 pt-4 sm:col-span-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : deal ? "Save deal" : "Create deal"}</Button>
        </div>
      </form>
    </Modal>
  );
}
