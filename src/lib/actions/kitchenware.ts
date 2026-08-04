"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type KitchenwareData = {
  name: string;
  category: string;
  description?: string;
  usageInstructions?: string;
  remainingQuantity: number;
  unit: string;
  notes?: string;
};

export async function getKitchenware() {
  return db.kitchenware.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createKitchenware(data: KitchenwareData) {
  await db.kitchenware.create({ data });
  revalidatePath("/kitchenware");
}

export async function updateKitchenware(id: string, data: KitchenwareData) {
  await db.kitchenware.update({ where: { id }, data });
  revalidatePath("/kitchenware");
}

export async function deleteKitchenware(id: string) {
  await db.kitchenware.delete({ where: { id } });
  revalidatePath("/kitchenware");
}
