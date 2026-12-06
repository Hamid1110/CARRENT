// GET  /api/cars   public — list cars. Query: q, type, city, minPrice, maxPrice, available, sort, page, limit
// POST /api/cars   ADMIN or OWNER — add a car (an owner's car is linked to them)

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { queryParams } from "@/lib/http";
import { requireRole } from "@/lib/session";
import { createCar, listCars } from "@/lib/services/cars";

export async function GET(request: Request) {
  try {
    return NextResponse.json(await listCars(queryParams(request)));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    const car = await createCar(user, await readJson(request));
    return NextResponse.json({ car }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
