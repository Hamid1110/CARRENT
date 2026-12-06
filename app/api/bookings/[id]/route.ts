// GET    /api/bookings/:id   logged in — only your own booking (or a booking for your car / any booking for admin), else 403
// PATCH  /api/bookings/:id   { status } — customers may only cancel their pending booking; owners/admins may set any status
// DELETE /api/bookings/:id   ADMIN only

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { toBooking } from "@/lib/mappers";
import { requireUser } from "@/lib/session";
import { deleteBooking, getBookingFor, updateBookingStatus } from "@/lib/services/bookings";

export async function GET(_request: Request, ctx: RouteContext<"/api/bookings/[id]">) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    return NextResponse.json({ booking: toBooking(await getBookingFor(user, id)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/bookings/[id]">) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    return NextResponse.json({ booking: await updateBookingStatus(user, id, await readJson(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/bookings/[id]">) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    await deleteBooking(user, id);
    return NextResponse.json({ message: "Booking deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
