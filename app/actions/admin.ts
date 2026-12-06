"use server";

// Admin-only Server Actions: promo codes, road trips, site settings, user roles, messages.
// Every action starts with requireRole("ADMIN") — hiding the admin page is not enough.

import { revalidatePath } from "next/cache";
import { actionMessage, isObjectId, notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { createDeal, deleteDeal, updateDeal } from "@/lib/services/deals";
import { setUserRole } from "@/lib/services/users";
import { routeSchema, settingsSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/action-result";
import type { Role } from "@/lib/types";

async function run(work: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await requireRole("ADMIN");
    await work();
    revalidatePath("/", "layout");
    return { ok: true, data: undefined };
  } catch (error) {
    return { ok: false, error: actionMessage(error) };
  }
}

export async function saveDealAction(id: string | null, input: unknown) {
  return run(() => (id ? updateDeal(id, input) : createDeal(input)));
}

export async function deleteDealAction(id: string) {
  return run(() => deleteDeal(id));
}

export async function saveRouteAction(id: string | null, input: unknown) {
  return run(async () => {
    const data = routeSchema.parse(input);
    if (!id) return prisma.tripRoute.create({ data });
    if (!isObjectId(id) || !(await prisma.tripRoute.findUnique({ where: { id } }))) throw notFound("Road trip");
    return prisma.tripRoute.update({ where: { id }, data });
  });
}

export async function deleteRouteAction(id: string) {
  return run(async () => {
    if (!isObjectId(id) || !(await prisma.tripRoute.findUnique({ where: { id } }))) throw notFound("Road trip");
    await prisma.tripRoute.delete({ where: { id } });
  });
}

export async function saveSettingsAction(input: unknown) {
  return run(async () => {
    const data = settingsSchema.parse(input);
    await prisma.siteSettings.upsert({ where: { key: "site" }, update: data, create: { key: "site", ...data } });
  });
}

export async function setUserRoleAction(id: string, role: Role) {
  try {
    const admin = await requireRole("ADMIN");
    await setUserRole(admin, id, { role });
    revalidatePath("/admin");
    return { ok: true, data: undefined } as const;
  } catch (error) {
    return { ok: false, error: actionMessage(error) } as const;
  }
}

export async function deleteMessageAction(id: string) {
  return run(async () => {
    if (!isObjectId(id) || !(await prisma.contactMessage.findUnique({ where: { id } }))) throw notFound("Message");
    await prisma.contactMessage.delete({ where: { id } });
  });
}
