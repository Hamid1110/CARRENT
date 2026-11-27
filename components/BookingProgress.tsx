import { CarFront, Check } from "lucide-react";
import type { BookingStatus } from "@/lib/types";

interface BookingProgressProps {
  status: BookingStatus;
}

const STEPS = ["Requested", "Confirmed", "On the road", "Completed"];
const STEP_FOR: Record<BookingStatus, number> = { Pending: 0, Confirmed: 1, Completed: 3, Cancelled: -1 };

/** A small animated tracker showing how far along a booking is. */
export default function BookingProgress({ status }: BookingProgressProps) {
  const current = STEP_FOR[status];

  if (current < 0) {
    return <p className="mt-3 text-sm font-medium text-red-600">This booking was cancelled.</p>;
  }

  const percent = (current / (STEPS.length - 1)) * 100;

  return (
    <div className="mt-4" aria-label={`Booking progress: ${STEPS[current]}`}>
      <div className="relative mx-3 h-1.5 rounded-full bg-cloud">
        <div
          className="progress-fill absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent-soft to-brand-700"
          style={{ width: `${percent}%` }}
        />
        {/* the car sits at the current step */}
        <span
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-1000"
          style={{ left: `${percent}%` }}
          aria-hidden="true"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-white shadow-lg shadow-accent/40 ring-4 ring-white">
            <CarFront className="h-3.5 w-3.5" />
          </span>
        </span>
      </div>
      <ol className="mt-3 grid grid-cols-4 text-[0.7rem] font-semibold sm:text-xs">
        {STEPS.map((step, i) => (
          <li
            key={step}
            className={`flex items-center gap-1 ${i === 0 ? "" : i === STEPS.length - 1 ? "justify-end" : "justify-center"} ${i <= current ? "text-brand-700" : "text-ink/40"}`}
          >
            {i < current && <Check className="h-3 w-3" />}
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
