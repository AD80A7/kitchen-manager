"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type SeasoningComboData = {
  name: string;
  category: string;
  description?: string;
  seasoningIds: string;
};

export async function getSeasoningCombos() {
  const db = getDb();
  return db.seasoningCombo.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createSeasoningCombo(data: SeasoningComboData) {
  const db = getDb();
  await db.seasoningCombo.create({ data });
  revalidatePath("/seasonings/combos");
}

export async function updateSeasoningCombo(id: string, data: SeasoningComboData) {
  const db = getDb();
  await db.seasoningCombo.update({ where: { id }, data });
  revalidatePath("/seasonings/combos");
}

export async function deleteSeasoningCombo(id: string) {
  const db = getDb();
  await db.seasoningCombo.delete({ where: { id } });
  revalidatePath("/seasonings/combos");
}
