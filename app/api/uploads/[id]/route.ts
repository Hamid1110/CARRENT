// GET /api/uploads/:id   public — the picture bytes (cached by the browser for a year; uploads never change)

import { errorResponse, isObjectId, notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, ctx: RouteContext<"/api/uploads/[id]">) {
  try {
    const { id } = await ctx.params;
    if (!isObjectId(id)) throw notFound("Picture");
    const upload = await prisma.upload.findUnique({ where: { id } });
    if (!upload) throw notFound("Picture");
    return new Response(new Uint8Array(upload.data), {
      headers: { "Content-Type": upload.mimeType, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
