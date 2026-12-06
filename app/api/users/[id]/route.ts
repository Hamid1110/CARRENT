// PATCH /api/users/:id   ADMIN — change a user's role { role: "USER" | "OWNER" | "ADMIN" }

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { requireRole } from "@/lib/session";
import { setUserRole } from "@/lib/services/users";

export async function PATCH(request: Request, ctx: RouteContext<"/api/users/[id]">) {
  try {
    const admin = await requireRole("ADMIN");
    const { id } = await ctx.params;
    return NextResponse.json({ user: await setUserRole(admin, id, await readJson(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}
