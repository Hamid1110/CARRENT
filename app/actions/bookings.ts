"use server";

// Server Actions for bookings. Each one checks the session on the server first.

import { revalidatePath } from "next/cache";
import { actionMessage } from "@/lib/errors";
import { getCurrentUser, requireUser } from "@/lib/session";
import { createBooking, updateBookingStatus } from "@/lib/services/bookings";
import type { ActionResult } from "@/lib/action-result";
import type { Booking, BookingStatus } from "@/lib/types";

export async function createBookingAction(input: unknown): Promise<ActionResult<Booking>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Please log in to book a car." };
    const booking = await createBooking(user, input);
    revalidatePath("/", "layout");
    return { ok: true, data: booking };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}

/** Customers: cancel own pending booking. Owners/admins: any status (rules in lib/services/bookings.ts). */
export async function setBookingStatusAction(id: string, status: BookingStatus): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await updateBookingStatus(user, id, { status });
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}
