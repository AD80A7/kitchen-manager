"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type SeasoningData = {
  name: string;
  icon: string;
  category: string;
  functionDescription?: string;
  source?: string;
  brand?: string;
  remainingQuantity: number;
  unit: string;
  storageMethod?: string;
  storageDuration?: number | null;
  storageDurationUnit?: string;
  notes?: string;
};

export async function getSeasonings() {
  const db = getDb();
  return db.seasoning.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createSeasoning(data: SeasoningData) {
  const db = getDb();
  await db.seasoning.create({ data });
  revalidatePath("/seasonings");
}

export async function updateSeasoning(id: string, data: SeasoningData) {
  const db = getDb();
  await db.seasoning.update({ where: { id }, data });
  revalidatePath("/seasonings");
}

export async function deleteSeasoning(id: string) {
  const db = getDb();
  await db.seasoning.delete({ where: { id } });
  revalidatePath("/seasonings");
}

export async function getAllSeasoningNames() {
  const db = getDb();
  const items = await db.seasoning.findMany({ select: { name: true }, orderBy: { name: "asc" } });
  return items.map((i) => i.name);
}

type ParsedSeasoning = {
  name: string;
  icon: string;
  category: string;
  unit: string;
  functionDescription?: string;
  source?: string;
  brand?: string;
  notes?: string;
  storageMethod?: string;
  storageDuration?: number | null;
  storageDurationUnit?: string;
};

/**
 * Batch import seasonings from parsed text data.
 * If a seasoning with the same name exists, it will be updated instead of duplicated.
 */
export async function batchImportSeasonings(items: ParsedSeasoning[]) {
  const db = getDb();
  let imported = 0;
  let skipped = 0;

  for (const item of items) {
    if (!item.name.trim()) { skipped++; continue; }

    const existing = await db.seasoning.findFirst({ where: { name: item.name.trim() } });
    if (existing) {
      await db.seasoning.update({
        where: { id: existing.id },
        data: {
          icon: item.icon || existing.icon,
          category: item.category || existing.category,
          unit: item.unit || existing.unit,
          functionDescription: item.functionDescription ?? existing.functionDescription,
          source: item.source ?? existing.source,
          brand: item.brand ?? existing.brand,
          notes: item.notes ?? existing.notes,
          storageMethod: item.storageMethod ?? existing.storageMethod,
          storageDuration: item.storageDuration ?? existing.storageDuration,
          storageDurationUnit: item.storageDurationUnit ?? existing.storageDurationUnit,
        },
      });
    } else {
      await db.seasoning.create({
        data: {
          name: item.name.trim(),
          icon: item.icon || "🧂",
          category: item.category || "其他",
          unit: item.unit || "瓶",
          remainingQuantity: 1,
          functionDescription: item.functionDescription || null,
          source: item.source || null,
          brand: item.brand || null,
          notes: item.notes || null,
          storageMethod: item.storageMethod || null,
          storageDuration: item.storageDuration ?? null,
          storageDurationUnit: item.storageDurationUnit || null,
        },
      });
    }
    imported++;
  }

  revalidatePath("/seasonings");
  return { imported, skipped };
}
