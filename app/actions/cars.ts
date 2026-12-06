"use server";

// Server Actions for cars (admin + owner) and saved cars (any logged-in user).

import { revalidatePath } from "next/cache";
import { actionMessage } from "@/lib/errors";
import { requireRole, requireUser } from "@/lib/session";
import { createCar, deleteCar, updateCar } from "@/lib/services/cars";
import { toggleFavourite } from "@/lib/services/favourites";
import type { ActionResult } from "@/lib/action-result";
import type { Car } from "@/lib/types";

/** Creates a car when id is null, otherwise updates it. Owners can only touch their own cars. */
export async function saveCarAction(id: string | null, input: unknown): Promise<ActionResult<Car>> {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    const car = id ? await updateCar(user, id, input) : await createCar(user, input);
    revalidatePath("/", "layout");
    return { ok: true, data: car };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}

export async function deleteCarAction(id: string): Promise<ActionResult> {
  try {
    const user = await requireRole("ADMIN", "OWNER");
    await deleteCar(user, id);
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}

export async function toggleFavouriteAction(carId: string): Promise<ActionResult<{ saved: boolean }>> {
  try {
    const user = await requireUser();
    const result = await toggleFavourite(user, carId);
    revalidatePath("/", "layout");
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}
