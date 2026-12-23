"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type KitchenwareData = {
  name: string;
  icon: string;
  category: string;
  description?: string;
  usageInstructions?: string;
  remainingQuantity: number;
  unit: string;
  notes?: string;
};

export async function getKitchenware() {
  const db = getDb();
  return db.kitchenware.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createKitchenware(data: KitchenwareData) {
  const db = getDb();
  await db.kitchenware.create({ data });
  revalidatePath("/kitchenware");
}

export async function updateKitchenware(id: string, data: KitchenwareData) {
  const db = getDb();
  await db.kitchenware.update({ where: { id }, data });
  revalidatePath("/kitchenware");
}

export async function deleteKitchenware(id: string) {
  const db = getDb();
  await db.kitchenware.delete({ where: { id } });
  revalidatePath("/kitchenware");
}

type ParsedKitchenware = {
  name: string;
  icon: string;
  category: string;
  unit: string;
  remainingQuantity: number;
  description?: string;
  notes?: string;
};

/**
 * Batch import kitchenware from parsed text data.
 * If an item with the same name exists, it will be updated instead of duplicated.
 */
export async function batchImportKitchenware(items: ParsedKitchenware[]) {
  const db = getDb();
  let imported = 0;
  let skipped = 0;

  for (const item of items) {
    if (!item.name.trim()) { skipped++; continue; }

    const existing = await db.kitchenware.findFirst({ where: { name: item.name.trim() } });
    if (existing) {
      await db.kitchenware.update({
        where: { id: existing.id },
        data: {
          icon: item.icon || existing.icon,
          category: item.category || existing.category,
          unit: item.unit || existing.unit,
          remainingQuantity: item.remainingQuantity ?? existing.remainingQuantity,
          description: item.description ?? existing.description,
          notes: item.notes ?? existing.notes,
        },
      });
    } else {
      await db.kitchenware.create({
        data: {
          name: item.name.trim(),
          icon: item.icon || "🔧",
          category: item.category || "辅助工具类（烹饪操作）",
          unit: item.unit || "个",
          remainingQuantity: item.remainingQuantity || 1,
          description: item.description || null,
          notes: item.notes || null,
        },
      });
    }
    imported++;
  }

  revalidatePath("/kitchenware");
  return { imported, skipped };
}
