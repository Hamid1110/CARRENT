// PATCH  /api/deals/:id   ADMIN — change a promo code
// DELETE /api/deals/:id   ADMIN — delete a promo code

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { requireRole } from "@/lib/session";
import { deleteDeal, updateDeal } from "@/lib/services/deals";

export async function PATCH(request: Request, ctx: RouteContext<"/api/deals/[id]">) {
  try {
    await requireRole("ADMIN");
    const { id } = await ctx.params;
    return NextResponse.json({ deal: await updateDeal(id, await readJson(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/deals/[id]">) {
  try {
    await requireRole("ADMIN");
    const { id } = await ctx.params;
    await deleteDeal(id);
    return NextResponse.json({ message: "Deal deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
