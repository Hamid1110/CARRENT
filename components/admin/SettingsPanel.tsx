"use client";

// Client Component: controlled form for the site-wide text (hero, contact
// details, announcement bar). Saving writes to the shared store.

import { useState } from "react";
import type { FormEvent } from "react";
import { RotateCcw, Save } from "lucide-react";
import { defaultSettings } from "@/lib/constants";
import type { SiteSettings } from "@/lib/types";
import FormField, { inputClass } from "../FormField";
import Button from "../Button";

interface SettingsPanelProps {
  settings: SiteSettings;
  /** Saves the settings; resolves to an error message, or null when it worked. */
  onSave: (settings: SiteSettings) => Promise<string | null>;
}

type SettingsErrors = Partial<Record<keyof SiteSettings, string>>;

export default function SettingsPanel({ settings, onSave }: SettingsPanelProps) {
  const [values, setValues] = useState<SiteSettings>(settings);
  const [errors, setErrors] = useState<SettingsErrors>({});

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const e: SettingsErrors = {};
    if (!values.heroTitle.trim()) e.heroTitle = "Enter a headline.";
    if (values.heroSubtitle.trim().length < 10) e.heroSubtitle = "Write at least 10 characters.";
    if (!values.phone.trim()) e.phone = "Enter a phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) e.email = "Enter a valid email.";
    if (values.announcementEnabled && !values.announcementText.trim()) e.announcementText = "Write the announcement or turn it off.";
    if (values.announcementLink && !values.announcementLink.startsWith("/") && !values.announcementLink.startsWith("https://"))
      e.announcementLink = "Use a page like /road-trips or a full https:// link.";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setSaving(true);
    setFormError("");
    const problem = await onSave(values);
    setSaving(false);
    if (problem) setFormError(problem);
  }

  const field = (key: keyof SiteSettings) => ({
    id: `set-${key}`,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `set-${key}-error` : undefined,
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-extrabold">Home page hero</h2>
        <p className="text-sm text-ink/55">The big text at the top of the home page.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField id="set-heroEyebrow" label="Small label above headline" className="sm:col-span-2">
            <input {...field("heroEyebrow")} className={inputClass} value={values.heroEyebrow} onChange={(e) => update("heroEyebrow", e.target.value)} />
          </FormField>
          <FormField id="set-heroTitle" label="Headline" error={errors.heroTitle}>
            <input {...field("heroTitle")} className={inputClass} value={values.heroTitle} onChange={(e) => update("heroTitle", e.target.value)} />
          </FormField>
          <FormField id="set-heroHighlight" label="Coloured part of headline">
            <input {...field("heroHighlight")} className={inputClass} value={values.heroHighlight} onChange={(e) => update("heroHighlight", e.target.value)} />
          </FormField>
          <FormField id="set-heroSubtitle" label="Text under headline" error={errors.heroSubtitle} className="sm:col-span-2">
            <textarea {...field("heroSubtitle")} rows={2} className={`${inputClass} h-auto py-3`} value={values.heroSubtitle} onChange={(e) => update("heroSubtitle", e.target.value)} />
          </FormField>
        </div>
      </section>

      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-extrabold">Announcement bar</h2>
        <p className="text-sm text-ink/55">The thin strip at the very top of every page.</p>
        <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={values.announcementEnabled} onChange={(e) => update("announcementEnabled", e.target.checked)} className="h-5 w-5 accent-accent" />
          Show the announcement bar
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
          <FormField id="set-announcementText" label="Message" error={errors.announcementText}>
            <input {...field("announcementText")} className={inputClass} value={values.announcementText} onChange={(e) => update("announcementText", e.target.value)} />
          </FormField>
          <FormField id="set-announcementLink" label="Link (optional)" error={errors.announcementLink} hint="e.g. /road-trips">
            <input {...field("announcementLink")} className={inputClass} value={values.announcementLink} onChange={(e) => update("announcementLink", e.target.value)} />
          </FormField>
        </div>
      </section>

      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h2 className="font-display text-lg font-extrabold">Contact details</h2>
        <p className="text-sm text-ink/55">Shown in the navbar, footer and Contact page.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField id="set-phone" label="Phone" error={errors.phone}>
            <input {...field("phone")} className={inputClass} value={values.phone} onChange={(e) => update("phone", e.target.value)} />
          </FormField>
          <FormField id="set-email" label="Email" error={errors.email}>
            <input {...field("email")} type="email" className={inputClass} value={values.email} onChange={(e) => update("email", e.target.value)} />
          </FormField>
          <FormField id="set-address" label="Address">
            <input {...field("address")} className={inputClass} value={values.address} onChange={(e) => update("address", e.target.value)} />
          </FormField>
          <FormField id="set-hours" label="Opening hours">
            <input {...field("hours")} className={inputClass} value={values.hours} onChange={(e) => update("hours", e.target.value)} />
          </FormField>
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={() => setValues(defaultSettings)}>
          <RotateCcw className="h-4 w-4" /> Restore defaults
        </Button>
        {formError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
