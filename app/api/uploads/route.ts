// POST /api/uploads   ADMIN or OWNER — upload a car picture (multipart form field "file").
// The picture is stored in MongoDB and served from GET /api/uploads/:id.

import { NextResponse } from "next/server";
import { AppError, errorResponse } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024; // pictures are resized in the browser first, so 2 MB is plenty

export async function POST(request: Request) {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw new AppError(400, "Send the picture in a form field called \"file\".");
    if (!ALLOWED.includes(file.type)) throw new AppError(400, "Only JPG, PNG or WebP pictures are allowed.");
    if (file.size > MAX_BYTES) throw new AppError(400, "Picture must be smaller than 2 MB.");

    const upload = await prisma.upload.create({
      data: { mimeType: file.type, size: file.size, data: Buffer.from(await file.arrayBuffer()), uploaderId: user.id },
      select: { id: true },
    });
    return NextResponse.json({ url: `/api/uploads/${upload.id}` }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
