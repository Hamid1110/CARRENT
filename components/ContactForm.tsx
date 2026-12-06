"use client";

// Client Component: controlled inputs with useState and validation on submit.
// Sending calls the sendContactAction Server Action, which validates again and
// saves the message in MongoDB (admins read it in Admin → Messages).

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import FormField, { inputClass } from "./FormField";
import Button from "./Button";
import { sendContactAction } from "@/app/actions/public";

interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const subjects = ["General question", "Booking help", "Corporate / long-term rental", "Wedding booking", "Feedback"];
const empty: ContactValues = { name: "", email: "", subject: "", message: "" };

function validate(v: ContactValues): ContactErrors {
  const e: ContactErrors = {};
  if (v.name.trim().length < 3) e.name = "Please enter your name (at least 3 letters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (!v.subject) e.subject = "Please choose a subject.";
  if (v.message.trim().length < 15) e.message = "Message should be at least 15 characters.";
  return e;
}

export default function ContactForm() {
  const [values, setValues] = useState<ContactValues>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [flying, setFlying] = useState(false);
  const [sendError, setSendError] = useState("");

  function update(key: keyof ContactValues, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // Save the message in the database (Server Action), while the paper plane flies off.
    const firstName = values.name.trim().split(" ")[0];
    setSendError("");
    setFlying(true);
    const [result] = await Promise.all([sendContactAction(values), new Promise((r) => setTimeout(r, 950))]);
    setFlying(false);
    if (!result.ok) {
      setSendError(result.error);
      return;
    }
    setSentTo(firstName);
    setValues(empty);
  }

  if (sentTo) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h2 className="mt-4 font-display text-2xl font-extrabold">Thanks, {sentTo}!</h2>
        <p className="mt-2 text-ink/65">Your message has been sent. We usually reply within a few hours.</p>
        <Button variant="secondary" className="mt-6" onClick={() => setSentTo(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  const aria = (key: keyof ContactValues) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `c-${key}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4 rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8"
    >
      <FormField id="c-name" label="Your name" error={errors.name}>
        <input
          id="c-name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
          {...aria("name")}
        />
      </FormField>
      <FormField id="c-email" label="Email" error={errors.email}>
        <input
          id="c-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          className={inputClass}
          {...aria("email")}
        />
      </FormField>
      <FormField id="c-subject" label="Subject" error={errors.subject} className="sm:col-span-2">
        <select
          id="c-subject"
          value={values.subject}
          onChange={(e) => update("subject", e.target.value)}
          className={inputClass}
          {...aria("subject")}
        >
          <option value="">Choose a subject…</option>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </FormField>
      <FormField
        id="c-message"
        label="Message"
        error={errors.message}
        hint={`${values.message.trim().length}/15 characters minimum`}
        className="sm:col-span-2"
      >
        <textarea
          id="c-message"
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          className={`${inputClass} h-auto py-3`}
          {...aria("message")}
        />
      </FormField>
      <div className="relative sm:col-span-2">
        {flying && (
          <Send
            aria-hidden="true"
            className="plane-fly pointer-events-none absolute top-4 left-6 z-20 h-7 w-7 text-accent"
          />
        )}
        {sendError && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {sendError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={flying}>
          <Send className={`h-5 w-5 transition-opacity ${flying ? "opacity-0" : ""}`} />{" "}
          {flying ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
