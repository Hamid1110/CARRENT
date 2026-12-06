// Promo-code rules: anyone can read active deals, only admins change them.

import { prisma } from "../prisma";
import { AppError, isObjectId, notFound } from "../errors";
import { toDeal } from "../mappers";
import { dealSchema, onlySent } from "../validation";
import type { Deal } from "../types";

export async function listDeals(includeHidden = false): Promise<Deal[]> {
  const rows = await prisma.deal.findMany({ where: includeHidden ? {} : { active: true }, orderBy: { createdAt: "asc" } });
  return rows.map(toDeal);
}

async function assertCodeFree(code: string, exceptId?: string) {
  const clash = await prisma.deal.findUnique({ where: { code } });
  if (clash && clash.id !== exceptId) throw new AppError(409, `The code ${code} is already used by another deal.`);
}

export async function createDeal(input: unknown): Promise<Deal> {
  const data = dealSchema.parse(input);
  await assertCodeFree(data.code);
  return toDeal(await prisma.deal.create({ data }));
}

export async function updateDeal(id: string, input: unknown): Promise<Deal> {
  if (!isObjectId(id)) throw notFound("Deal");
  const data = onlySent(dealSchema.partial().parse(input), input);
  if (Object.keys(data).length === 0) throw new AppError(400, "Send at least one field to change.");
  const existing = await prisma.deal.findUnique({ where: { id } });
  if (!existing) throw notFound("Deal");
  if (data.code) await assertCodeFree(data.code, id);
  return toDeal(await prisma.deal.update({ where: { id }, data }));
}

export async function deleteDeal(id: string): Promise<void> {
  if (!isObjectId(id)) throw notFound("Deal");
  const existing = await prisma.deal.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Deal");
  await prisma.deal.delete({ where: { id } });
}
