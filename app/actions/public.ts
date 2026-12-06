"use server";

// Server Actions for the contact form (anyone) and car reviews (logged in).

import { revalidatePath } from "next/cache";
import { actionMessage } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { saveReview } from "@/lib/services/reviews";
import { contactSchema } from "@/lib/validation";
import type { ActionResult, FormState } from "@/lib/action-result";

export async function sendContactAction(input: unknown): Promise<ActionResult> {
  try {
    const data = contactSchema.parse(input);
    await prisma.contactMessage.create({ data });
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}

export async function saveReviewAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { rating: String(formData.get("rating") ?? ""), text: String(formData.get("text") ?? "") };
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Please log in to write a review.", values };
    await saveReview(user, { carId: formData.get("carId"), rating: formData.get("rating"), text: formData.get("text") });
    revalidatePath(`/cars/${formData.get("carId")}`);
    return { success: "Thanks! Your review is saved." };
  } catch (error) {
    return { error: actionMessage(error), values };
  }
}
