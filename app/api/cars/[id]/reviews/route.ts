// GET  /api/cars/:id/reviews   public — reviews for one car
// POST /api/cars/:id/reviews   logged in — add or update your review { rating, text }

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { listReviews, saveReview } from "@/lib/services/reviews";

export async function GET(_request: Request, ctx: RouteContext<"/api/cars/[id]/reviews">) {
  try {
    const { id } = await ctx.params;
    return NextResponse.json({ reviews: await listReviews(id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, ctx: RouteContext<"/api/cars/[id]/reviews">) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const body = (await readJson(request)) as Record<string, unknown>;
    const review = await saveReview(user, { ...body, carId: id });
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
