"use client";

// Client Component: buttons that call the setBookingStatusAction Server Action.
// The buttons only appear for people who may use them, but the action checks again on the server.

import { useState, useTransition } from "react";
import type { BookingStatus } from "@/lib/types";
import { setBookingStatusAction } from "@/app/actions/bookings";
import Button from "../Button";

interface BookingActionsProps {
  id: string;
  status: BookingStatus;
  isCustomer: boolean;
  /** Admin, or the owner of the booked car. */
  isStaff: boolean;
}

const STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

export default function BookingActions({ id, status, isCustomer, isStaff }: BookingActionsProps) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function change(next: BookingStatus) {
    if (next === "Cancelled" && !window.confirm("Cancel this booking?")) return;
    setError("");
    start(async () => {
      const result = await setBookingStatusAction(id, next);
      if (!result.ok) setError(result.error);
    });
  }

  if (!isStaff && !(isCustomer && status === "Pending")) return null;

  return (
    <div className="mt-5">
      {isStaff ? (
        <label className="flex items-center gap-3 text-sm font-semibold">
          Status
          <select
            value={status}
            disabled={pending}
            onChange={(e) => change(e.target.value as BookingStatus)}
            className="h-10 rounded-xl border border-ink/15 bg-white px-3"
          >
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      ) : (
        <Button variant="secondary" onClick={() => change("Cancelled")} disabled={pending}>
          {pending ? "Cancelling…" : "Cancel booking"}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
