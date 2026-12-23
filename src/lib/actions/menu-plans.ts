"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type MenuPlanData = {
  name: string;
  date: Date;
  mealType: string;
  recipeIds: string;
  notes?: string;
};

export async function getMenuPlans() {
  const db = getDb();
  return db.menuPlan.findMany({
    orderBy: { date: "desc" },
  });
}

export async function createMenuPlan(data: MenuPlanData) {
  const db = getDb();
  await db.menuPlan.create({ data });
  revalidatePath("/menu-plan");
}

export async function updateMenuPlan(id: string, data: MenuPlanData) {
  const db = getDb();
  await db.menuPlan.update({ where: { id }, data });
  revalidatePath("/menu-plan");
}

export async function deleteMenuPlan(id: string) {
  const db = getDb();
  await db.menuPlan.delete({ where: { id } });
  revalidatePath("/menu-plan");
}

export async function toggleMenuPlanCompleted(id: string, completed: boolean) {
  const db = getDb();
  await db.menuPlan.update({ where: { id }, data: { completed: !completed } });
  revalidatePath("/menu-plan");
}
