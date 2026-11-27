"use client";

// Client Component: it handles a click and reads/updates the shared saved-cars state.

import { Heart } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";

interface FavouriteButtonProps {
  carId: string;
  carName: string;
  /** "icon" = round button on a card photo, "full" = labelled button on the detail page. */
  variant?: "icon" | "full";
}

export default function FavouriteButton({ carId, carName, variant = "icon" }: FavouriteButtonProps) {
  const { isFavourite, toggleFavourite } = useRentalStore();
  const saved = isFavourite(carId);
  const label = saved ? `Remove ${carName} from saved cars` : `Save ${carName}`;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => toggleFavourite(carId)}
        aria-pressed={saved}
        aria-label={label}
        className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
          saved
            ? "border-accent bg-brand-50 text-brand-700"
            : "border-ink/15 bg-white text-ink hover:border-ink/35"
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-accent text-accent" : ""}`} />
        {saved ? "Saved" : "Save car"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // the card itself is a link
        toggleFavourite(carId);
      }}
      aria-pressed={saved}
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-full bg-white/90 shadow-md backdrop-blur transition-transform hover:scale-110"
    >
      <Heart className={`h-5 w-5 ${saved ? "fill-accent text-accent" : "text-ink"}`} />
    </button>
  );
}
