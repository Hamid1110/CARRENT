"use client";

// Client Component: the photo viewer needs state (which photo, which filter,
// full-screen open or not) and click / keyboard handlers.

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, MoveHorizontal, X } from "lucide-react";
import { EXTERIOR_LABELS } from "@/lib/types";
import type { GalleryImage } from "@/lib/types";
import CarImage from "./CarImage";

interface CarGalleryProps {
  name: string;
  cover: string;
  images: GalleryImage[];
}

type Filter = "All" | "Exterior" | "Interior";

export default function CarGallery({ name, cover, images }: CarGalleryProps) {
  // The cover photo is always the first exterior view.
  const all: GalleryImage[] = [{ id: "cover", label: "Front", src: cover }, ...images];
  const [filter, setFilter] = useState<Filter>("All");
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const shown = all.filter((img) => {
    if (filter === "All") return true;
    const exterior = EXTERIOR_LABELS.includes(img.label);
    return filter === "Exterior" ? exterior : !exterior;
  });
  const safeIndex = Math.min(index, shown.length - 1);
  const current = shown[safeIndex];
  const go = (step: number) => setIndex((safeIndex + step + shown.length) % shown.length);

  // "Drag to spin": dragging sideways turns through the photos, like rotating the car.
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const STEP_PX = 70;

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return; // keep arrow buttons clickable
    drag.current = { x: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || shown.length < 2) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) >= STEP_PX) {
      setIndex((i) => (Math.min(i, shown.length - 1) + (dx < 0 ? 1 : -1) + shown.length) % shown.length);
      drag.current = { x: e.clientX, moved: true };
    }
  }

  function handlePointerUp() {
    drag.current = null;
  }

  const hasInterior = all.some((img) => !EXTERIOR_LABELS.includes(img.label));

  // Arrow keys and Escape in full-screen mode.
  useEffect(() => {
    if (!fullscreen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") setIndex((i) => (Math.min(i, shown.length - 1) + 1) % shown.length);
      if (e.key === "ArrowLeft") setIndex((i) => (Math.min(i, shown.length - 1) - 1 + shown.length) % shown.length);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen, shown.length]);

  return (
    <div>
      {/* Main photo with cross-fade */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="group relative grid aspect-[16/10] cursor-grab touch-pan-y overflow-hidden rounded-3xl bg-cloud shadow-xl shadow-ink/10 select-none [perspective:1600px] active:cursor-grabbing"
      >
        {/* garage door rolls up when the page opens */}
        <div
          aria-hidden="true"
          className="garage-door pointer-events-none absolute inset-0 z-30 flex items-end justify-center pb-4"
        >
          <span className="h-2 w-24 rounded-full bg-ink/40" />
        </div>
        {shown.map((img, i) => (
          <div
            key={img.id}
            aria-hidden={i !== safeIndex}
            className={`relative [grid-area:1/1] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
              i === safeIndex
                ? "opacity-100 [transform:rotateY(0deg)_scale(1)]"
                : i < safeIndex
                  ? "opacity-0 [transform:rotateY(35deg)_translateZ(-220px)_scale(0.9)]"
                  : "opacity-0 [transform:rotateY(-35deg)_translateZ(-220px)_scale(0.9)]"
            }`}
          >
            <CarImage
              src={img.src}
              alt={`${name} – ${img.label}`}
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority={i === 0}
            />
          </div>
        ))}

        <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-sm font-bold text-ink shadow backdrop-blur">
          {current.label} view
        </span>
        {shown.length > 1 && (
          <span className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <MoveHorizontal className="h-3.5 w-3.5 animate-pulse" /> Drag to spin
          </span>
        )}
        <span className="absolute right-4 bottom-4 rounded-full bg-black/50 px-3 py-1 font-mono text-xs text-white">
          {safeIndex + 1} / {shown.length}
        </span>

        <button
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label="Open full screen"
          className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow backdrop-blur hover:bg-white"
        >
          <Expand className="h-5 w-5" />
        </button>
        {shown.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Filter chips */}
      {hasInterior && (
        <div className="mt-4 flex gap-2" role="group" aria-label="Photo filter">
          {(["All", "Exterior", "Interior"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setIndex(0);
              }}
              aria-pressed={filter === f}
              className={`h-9 rounded-xl px-4 text-sm font-semibold transition-colors ${
                filter === f ? "bg-ink text-white" : "border border-ink/12 bg-white hover:border-ink/30"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Thumbnails */}
      <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
        {shown.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show ${img.label} view`}
            aria-current={i === safeIndex}
            className={`relative w-24 shrink-0 overflow-hidden rounded-xl text-left ring-2 transition-all sm:w-28 ${
              i === safeIndex ? "ring-accent" : "opacity-70 ring-transparent hover:opacity-100"
            }`}
          >
            <span className="relative block aspect-[4/3] bg-cloud">
              <CarImage src={img.src} alt="" sizes="112px" />
            </span>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pt-4 pb-1 text-[0.7rem] font-semibold text-white">
              {img.label}
            </span>
          </button>
        ))}
      </div>

      {/* Full-screen viewer */}
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photos`}
          className="fixed inset-0 z-[120] flex flex-col bg-black/95"
        >
          <div className="flex items-center justify-between p-4 text-white">
            <p className="font-semibold">
              {name} · <span className="text-white/60">{current.label}</span>
            </p>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              aria-label="Close full screen"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex-1">
            <CarImage src={current.src} alt={`${name} – ${current.label}`} sizes="100vw" className="!object-contain" />
            {shown.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-4 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-4 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <p className="p-4 text-center font-mono text-sm text-white/60">
            {safeIndex + 1} / {shown.length} · use ← → keys
          </p>
        </div>
      )}
    </div>
  );
}
