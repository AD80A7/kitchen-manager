"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type IngredientData = {
  name: string;
  category: string;
  preparationMethods?: string;
  storageInfo?: string;
  defaultUnit: string;
  notes?: string;
};

export async function getIngredients() {
  return db.ingredient.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createIngredient(data: IngredientData) {
  await db.ingredient.create({ data });
  revalidatePath("/ingredients");
}

export async function updateIngredient(id: string, data: IngredientData) {
  await db.ingredient.update({ where: { id }, data });
  revalidatePath("/ingredients");
}

export async function deleteIngredient(id: string) {
  await db.ingredient.delete({ where: { id } });
  revalidatePath("/ingredients");
}
