// POST /api/register   public — create an account { name, email, password, confirm, accountType? }

import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/errors";
import { registerUser } from "@/lib/services/users";

export async function POST(request: Request) {
  try {
    const user = await registerUser(await readJson(request));
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
