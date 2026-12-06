// GET  /api/deals   public — active promo codes (?all=true also returns hidden ones, ADMIN only)
// POST /api/deals   ADMIN — create a promo code

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { requireRole } from "@/lib/session";
import { createDeal, listDeals } from "@/lib/services/deals";

export async function GET(request: Request) {
  try {
    const all = new URL(request.url).searchParams.get("all") === "true";
    if (all) await requireRole("ADMIN");
    return NextResponse.json({ deals: await listDeals(all) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireRole("ADMIN");
    return NextResponse.json({ deal: await createDeal(await readJson(request)) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
