"use client";

// Client Component: list of road-trip routes with an add/edit form (controlled
// inputs + validation) that saves to the shared store.

import { useState } from "react";
import type { FormEvent } from "react";
import { Map as MapIcon, Mountain, Pencil, Plus, Route, Trash2 } from "lucide-react";
import type { Terrain, TripRoute } from "@/lib/types";
import Badge from "../Badge";
import Button from "../Button";
import EmptyState from "../EmptyState";
import FormField, { inputClass } from "../FormField";
import Modal from "../Modal";

interface RoutesPanelProps {
  routes: TripRoute[];
  /** Saves the route; resolves to an error message, or null when it worked. */
  onSave: (route: TripRoute) => Promise<string | null>;
  onDelete: (route: TripRoute) => void;
}

interface RouteValues {
  from: string;
  to: string;
  distanceKm: string;
  hours: string;
  terrain: Terrain;
  highlight: string;
}

type RouteErrors = Partial<Record<keyof RouteValues, string>>;

const TERRAINS: Terrain[] = ["Motorway", "Highway", "Mountain"];

function RouteForm({ route, onCancel, onSave }: { route: TripRoute | null; onCancel: () => void; onSave: (r: TripRoute) => Promise<string | null> }) {
  const [values, setValues] = useState<RouteValues>({
    from: route?.from ?? "",
    to: route?.to ?? "",
    distanceKm: route ? String(route.distanceKm) : "",
    hours: route ? String(route.hours) : "",
    terrain: route?.terrain ?? "Highway",
    highlight: route?.highlight ?? "",
  });
  const [errors, setErrors] = useState<RouteErrors>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function update<K extends keyof RouteValues>(key: K, value: RouteValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const e: RouteErrors = {};
    const km = Number(values.distanceKm);
    const hours = Number(values.hours);
    if (values.from.trim().length < 2) e.from = "Enter the starting city.";
    if (values.to.trim().length < 2) e.to = "Enter the destination.";
    else if (values.to.trim().toLowerCase() === values.from.trim().toLowerCase()) e.to = "Destination must be different.";
    if (!km || km < 10 || km > 3000) e.distanceKm = "Distance must be 10–3000 km.";
    if (!hours || hours < 0.5 || hours > 48) e.hours = "Time must be 0.5–48 hours.";
    if (values.highlight.trim().length < 5) e.highlight = "Write a short highlight.";
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setSaving(true);
    setFormError("");
    const problem = await onSave({
      id: route?.id ?? "",
      from: values.from.trim(),
      to: values.to.trim(),
      distanceKm: Math.round(km),
      hours: Math.round(hours * 10) / 10,
      terrain: values.terrain,
      highlight: values.highlight.trim(),
    });
    setSaving(false);
    if (problem) setFormError(problem);
  }

  const err = (key: keyof RouteValues) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `rt-${key}-error` : undefined });

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <FormField id="rt-from" label="From" error={errors.from}>
        <input id="rt-from" className={inputClass} value={values.from} onChange={(e) => update("from", e.target.value)} placeholder="Lahore" {...err("from")} />
      </FormField>
      <FormField id="rt-to" label="To" error={errors.to}>
        <input id="rt-to" className={inputClass} value={values.to} onChange={(e) => update("to", e.target.value)} placeholder="Murree" {...err("to")} />
      </FormField>
      <FormField id="rt-distanceKm" label="Distance one way (km)" error={errors.distanceKm}>
        <input id="rt-distanceKm" type="number" className={inputClass} value={values.distanceKm} onChange={(e) => update("distanceKm", e.target.value)} {...err("distanceKm")} />
      </FormField>
      <FormField id="rt-hours" label="Driving time one way (hours)" error={errors.hours}>
        <input id="rt-hours" type="number" step="0.5" className={inputClass} value={values.hours} onChange={(e) => update("hours", e.target.value)} {...err("hours")} />
      </FormField>
      <FormField id="rt-terrain" label="Road type" hint="Mountain trips only suggest SUVs and pickups." className="sm:col-span-2">
        <select id="rt-terrain" className={inputClass} value={values.terrain} onChange={(e) => update("terrain", e.target.value as Terrain)}>
          {TERRAINS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </FormField>
      <FormField id="rt-highlight" label="Highlight" error={errors.highlight} className="sm:col-span-2">
        <input id="rt-highlight" className={inputClass} value={values.highlight} onChange={(e) => update("highlight", e.target.value)} placeholder="Pine forests and Mall Road." {...err("highlight")} />
      </FormField>
      {formError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2">
          {formError}
        </p>
      )}
      <div className="flex justify-end gap-3 border-t border-ink/10 pt-4 sm:col-span-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : route ? "Save route" : "Add route"}</Button>
      </div>
    </form>
  );
}

export default function RoutesPanel({ routes, onSave, onDelete }: RoutesPanelProps) {
  const [editing, setEditing] = useState<{ route: TripRoute | null } | null>(null);

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold">Road trip routes</h2>
          <p className="text-sm text-ink/55">Shown in the planner on the Road Trips page.</p>
        </div>
        <Button onClick={() => setEditing({ route: null })}>
          <Plus className="h-4 w-4" /> New route
        </Button>
      </div>

      {routes.length === 0 ? (
        <EmptyState icon={MapIcon} title="No routes" message="Add a route so customers can plan a trip." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {routes.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                {r.terrain === "Mountain" ? <Mountain className="h-5 w-5" /> : <Route className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {r.from} → {r.to}
                </p>
                <p className="flex flex-wrap items-center gap-2 text-xs text-ink/55">
                  {r.distanceKm} km · {r.hours} h <Badge>{r.terrain}</Badge>
                </p>
              </div>
              <button type="button" onClick={() => setEditing({ route: r })} aria-label={`Edit ${r.from} to ${r.to}`} className="grid h-9 w-9 place-items-center rounded-xl border border-ink/12 hover:bg-mist">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onDelete(r)} aria-label={`Delete ${r.from} to ${r.to}`} className="grid h-9 w-9 place-items-center rounded-xl text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Modal open title={editing.route ? "Edit route" : "New route"} onClose={() => setEditing(null)} size="lg">
          <RouteForm
            route={editing.route}
            onCancel={() => setEditing(null)}
            onSave={async (route) => {
              const problem = await onSave(route);
              if (!problem) setEditing(null);
              return problem;
            }}
          />
        </Modal>
      )}
    </div>
  );
}
