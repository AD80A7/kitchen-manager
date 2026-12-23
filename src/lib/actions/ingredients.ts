"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type IngredientData = {
  name: string;
  icon: string;
  category: string;
  preparationMethods?: string;
  defaultUnit: string;
  storageMethod?: string;
  storageDuration?: number | null;
  storageDurationUnit?: string;
  notes?: string;
};

export async function getIngredients() {
  const db = getDb();
  return db.ingredient.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createIngredient(data: IngredientData) {
  const db = getDb();
  await db.ingredient.create({ data });
  revalidatePath("/ingredients");
}

export async function updateIngredient(id: string, data: IngredientData) {
  const db = getDb();
  await db.ingredient.update({ where: { id }, data });
  revalidatePath("/ingredients");
}

export async function deleteIngredient(id: string) {
  const db = getDb();
  await db.ingredient.delete({ where: { id } });
  revalidatePath("/ingredients");
}

export async function getAllIngredientNames() {
  const db = getDb();
  const items = await db.ingredient.findMany({ select: { name: true }, orderBy: { name: "asc" } });
  return items.map((i) => i.name);
}

type ParsedIngredient = {
  name: string;
  icon: string;
  category: string;
  defaultUnit: string;
  preparationMethods?: string;
  notes?: string;
  storageMethod?: string;
  storageDuration?: number | null;
  storageDurationUnit?: string;
};

/**
 * Batch import ingredients from parsed text data.
 * If an ingredient with the same name exists, it will be updated instead of duplicated.
 */
export async function batchImportIngredients(items: ParsedIngredient[]) {
  const db = getDb();
  let imported = 0;
  let skipped = 0;

  for (const item of items) {
    if (!item.name.trim()) { skipped++; continue; }

    const existing = await db.ingredient.findFirst({ where: { name: item.name.trim() } });
    if (existing) {
      await db.ingredient.update({
        where: { id: existing.id },
        data: {
          icon: item.icon || existing.icon,
          category: item.category || existing.category,
          defaultUnit: item.defaultUnit || existing.defaultUnit,
          preparationMethods: item.preparationMethods ?? existing.preparationMethods,
          notes: item.notes ?? existing.notes,
          storageMethod: item.storageMethod ?? existing.storageMethod,
          storageDuration: item.storageDuration ?? existing.storageDuration,
          storageDurationUnit: item.storageDurationUnit ?? existing.storageDurationUnit,
        },
      });
    } else {
      await db.ingredient.create({
        data: {
          name: item.name.trim(),
          icon: item.icon || "🥬",
          category: item.category || "叶菜类",
          defaultUnit: item.defaultUnit || "个",
          preparationMethods: item.preparationMethods || null,
          notes: item.notes || null,
          storageMethod: item.storageMethod || null,
          storageDuration: item.storageDuration ?? null,
          storageDurationUnit: item.storageDurationUnit || null,
        },
      });
    }
    imported++;
  }

  revalidatePath("/ingredients");
  return { imported, skipped };
}
