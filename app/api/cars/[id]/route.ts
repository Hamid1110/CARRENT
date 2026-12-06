// GET    /api/cars/:id   public — one car
// PATCH  /api/cars/:id   ADMIN, or the OWNER who listed it — change some fields (PUT does the same)
// DELETE /api/cars/:id   ADMIN, or the OWNER who listed it

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { requireRole } from "@/lib/session";
import { deleteCar, getCar, updateCar } from "@/lib/services/cars";

export async function GET(_request: Request, ctx: RouteContext<"/api/cars/[id]">) {
  try {
    const { id } = await ctx.params;
    return NextResponse.json({ car: await getCar(id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/cars/[id]">) {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    const { id } = await ctx.params;
    return NextResponse.json({ car: await updateCar(user, id, await readJson(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export const PUT = PATCH;

export async function DELETE(_request: Request, ctx: RouteContext<"/api/cars/[id]">) {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    const { id } = await ctx.params;
    await deleteCar(user, id);
    return NextResponse.json({ message: "Car deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
