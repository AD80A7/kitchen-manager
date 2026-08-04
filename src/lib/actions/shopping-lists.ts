"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getShoppingLists() {
  return db.shoppingList.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
}

export async function createShoppingList(data: {
  name: string;
  sourcePlanIds: string;
  items: { ingredientId?: string; seasoningId?: string; name: string; quantity: number; unit: string; notes?: string }[];
}) {
  const list = await db.shoppingList.create({
    data: {
      name: data.name,
      sourcePlanIds: data.sourcePlanIds,
      items: { create: data.items },
    },
  });
  revalidatePath("/shopping-list");
  return list;
}

export async function deleteShoppingList(id: string) {
  await db.shoppingList.delete({ where: { id } });
  revalidatePath("/shopping-list");
}

export async function toggleShoppingItem(id: string, purchased: boolean) {
  await db.shoppingItem.update({ where: { id }, data: { purchased: !purchased } });
  revalidatePath("/shopping-list");
}

// Get aggregated shopping list from menu plans
export async function getAggregatedShoppingItems(planIds: string[]) {
  const plans = await db.menuPlan.findMany({
    where: { id: { in: planIds } },
  });

  const recipeIds = plans.flatMap((p) => {
    try { return JSON.parse(p.recipeIds) as string[]; }
    catch { return []; }
  });

  const recipes = await db.recipe.findMany({
    where: { id: { in: recipeIds } },
    include: {
      ingredients: { include: { ingredient: true } },
      seasonings: { include: { seasoning: true } },
    },
  });

  // Aggregate
  const ingredientMap = new Map<string, { name: string; quantity: number; unit: string }>();
  const seasoningMap = new Map<string, { name: string; quantity: number; unit: string }>();

  for (const recipe of recipes) {
    for (const ri of recipe.ingredients) {
      const key = ri.ingredientId;
      const existing = ingredientMap.get(key);
      if (existing) {
        existing.quantity += ri.quantity;
      } else {
        ingredientMap.set(key, { name: ri.ingredient.name, quantity: ri.quantity, unit: ri.unit });
      }
    }
    for (const rs of recipe.seasonings) {
      const key = rs.seasoningId;
      const existing = seasoningMap.get(key);
      if (existing) {
        existing.quantity += rs.quantity;
      } else {
        seasoningMap.set(key, { name: rs.seasoning.name, quantity: rs.quantity, unit: rs.unit });
      }
    }
  }

  return {
    ingredients: Array.from(ingredientMap.values()),
    seasonings: Array.from(seasoningMap.values()),
  };
}
