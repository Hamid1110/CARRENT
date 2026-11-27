"use client";

// Client Component: reads the announcement text from the store (editable in admin)
// and uses useState so a visitor can close it.

import Link from "next/link";
import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useRentalStore } from "./providers/RentalStore";

export default function AnnouncementBar() {
  const { settings } = useRentalStore();
  const [closed, setClosed] = useState(false);

  if (closed || !settings.announcementEnabled || !settings.announcementText.trim()) return null;

  return (
    <div className="relative bg-gradient-to-r from-brand-700 via-accent to-brand-700 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-10 py-2 text-center text-xs font-medium sm:text-sm">
        <Sparkles className="hidden h-4 w-4 shrink-0 sm:block" />
        {settings.announcementLink ? (
          <Link href={settings.announcementLink} className="underline-offset-4 hover:underline">
            {settings.announcementText}
          </Link>
        ) : (
          <span>{settings.announcementText}</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => setClosed(true)}
        aria-label="Close announcement"
        className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
