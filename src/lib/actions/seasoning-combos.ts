"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type SeasoningComboData = {
  name: string;
  category: string;
  description?: string;
  seasoningIds: string;
};

export async function getSeasoningCombos() {
  return db.seasoningCombo.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createSeasoningCombo(data: SeasoningComboData) {
  await db.seasoningCombo.create({ data });
  revalidatePath("/seasonings/combos");
}

export async function updateSeasoningCombo(id: string, data: SeasoningComboData) {
  await db.seasoningCombo.update({ where: { id }, data });
  revalidatePath("/seasonings/combos");
}

export async function deleteSeasoningCombo(id: string) {
  await db.seasoningCombo.delete({ where: { id } });
  revalidatePath("/seasonings/combos");
}
