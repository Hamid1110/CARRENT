import type { BookingStatus } from "@/lib/types";
import Badge from "./Badge";

interface BookingStatusBadgeProps {
  status: BookingStatus;
}

const tone = {
  Pending: "amber",
  Confirmed: "blue",
  Completed: "green",
  Cancelled: "red",
} as const;

export default function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return <Badge tone={tone[status]}>{status}</Badge>;
}
