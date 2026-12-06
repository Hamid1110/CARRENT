// GET  /api/bookings   logged in — USER: own bookings · OWNER: own + bookings for their cars · ADMIN: all
//                      Query: status=Pending|Confirmed|Completed|Cancelled, mine=true
// POST /api/bookings   logged in — book a car (price is calculated on the server)

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { queryParams } from "@/lib/http";
import { requireUser } from "@/lib/session";
import { createBooking, listBookings } from "@/lib/services/bookings";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    return NextResponse.json({ bookings: await listBookings(user, queryParams(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const booking = await createBooking(user, await readJson(request));
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
