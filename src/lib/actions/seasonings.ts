"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type SeasoningData = {
  name: string;
  icon: string;
  category: string;
  functionDescription?: string;
  source?: string;
  brand?: string;
  spicinessLevel?: number | null;
  remainingQuantity: number;
  unit: string;
  notes?: string;
};

export async function getSeasonings() {
  return db.seasoning.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createSeasoning(data: SeasoningData) {
  await db.seasoning.create({ data });
  revalidatePath("/seasonings");
}

export async function updateSeasoning(id: string, data: SeasoningData) {
  await db.seasoning.update({ where: { id }, data });
  revalidatePath("/seasonings");
}

export async function deleteSeasoning(id: string) {
  await db.seasoning.delete({ where: { id } });
  revalidatePath("/seasonings");
}
