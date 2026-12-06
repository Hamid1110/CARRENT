"use client";

// Client Component: lets the admin upload photos of each side of the car
// (front, rear, interior…), relabel them, reorder them and remove them.

import { useState } from "react";
import type { ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Images, Trash2, Upload } from "lucide-react";
import type { GalleryImage, GalleryLabel } from "@/lib/types";
import { checkImageFile, uploadImage } from "@/lib/imageUpload";
import CarImage from "../CarImage";

interface GalleryEditorProps {
  images: GalleryImage[];
  onChange: (images: GalleryImage[]) => void;
}

const LABELS: GalleryLabel[] = ["Front", "Side", "Rear", "Interior", "Dashboard", "Seats", "Boot", "Wheels", "Instruments"];
const MAX_PHOTOS = 12;

export default function GalleryEditor({ images, onChange }: GalleryEditorProps) {
  const [label, setLabel] = useState<GalleryLabel>("Interior");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // allow choosing the same file again
    if (files.length === 0) return;
    if (images.length + files.length > MAX_PHOTOS) {
      setError(`You can have up to ${MAX_PHOTOS} gallery photos.`);
      return;
    }
    setError("");
    setBusy(true);
    const added: GalleryImage[] = [];
    for (const [i, file] of files.entries()) {
      const problem = checkImageFile(file);
      if (problem) {
        setError(`${file.name}: ${problem}`);
        continue;
      }
      try {
        added.push({ id: `g-${Date.now().toString(36)}-${i}`, label, src: await uploadImage(file, 1000) });
      } catch (err) {
        setError((err as Error).message);
      }
    }
    onChange([...images, ...added]);
    setBusy(false);
  }

  function move(index: number, step: number) {
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    onChange(next);
  }

  return (
    <fieldset className="rounded-2xl border border-ink/12 p-4">
      <legend className="px-1 text-sm font-semibold">Gallery — every side of the car</legend>
      <p className="text-xs text-ink/55">
        Choose which view the photos show, then upload. Customers can flip through them on the car page.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          aria-label="View for new photos"
          value={label}
          onChange={(e) => setLabel(e.target.value as GalleryLabel)}
          className="h-11 rounded-xl border border-ink/15 bg-white px-3 text-sm"
        >
          {LABELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <label className="cta-accent inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold">
          <Upload className="h-4 w-4" />
          {busy ? "Processing…" : `Upload ${label} photos`}
          <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={busy} className="sr-only" />
        </label>
        <span className="text-xs text-ink/50">
          {images.length}/{MAX_PHOTOS}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {images.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-mist p-4 text-sm text-ink/60">
          <Images className="h-5 w-5" /> No gallery photos yet. Only the cover picture will be shown.
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {images.map((img, i) => (
            <li key={img.id} className="flex items-center gap-3 rounded-xl border border-ink/10 p-2">
              <span className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-cloud">
                <CarImage src={img.src} alt={img.label} sizes="80px" />
              </span>
              <select
                aria-label={`View for photo ${i + 1}`}
                value={img.label}
                onChange={(e) =>
                  onChange(images.map((g) => (g.id === img.id ? { ...g, label: e.target.value as GalleryLabel } : g)))
                }
                className="h-9 min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-2 text-sm"
              >
                {LABELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <div className="flex shrink-0">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-mist disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-mist disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => onChange(images.filter((g) => g.id !== img.id))} aria-label="Remove photo" className="grid h-8 w-8 place-items-center rounded-lg text-red-600 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
