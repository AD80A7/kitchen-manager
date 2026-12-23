"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getShoppingLists() {
  const db = getDb();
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
  const db = getDb();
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
  const db = getDb();
  await db.shoppingList.delete({ where: { id } });
  revalidatePath("/shopping-list");
}

export async function toggleShoppingItem(id: string, purchased: boolean) {
  const db = getDb();
  await db.shoppingItem.update({ where: { id }, data: { purchased: !purchased } });
  revalidatePath("/shopping-list");
}

// Get aggregated shopping list from menu plans
// 只汇总食材（忽略调料），并记录每个食材来自哪些菜谱
export async function getAggregatedShoppingItems(planIds: string[]) {
  const db = getDb();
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

  // 只聚合食材，忽略调料
  const ingredientMap = new Map<string, { name: string; quantity: number; unit: string; recipes: string[] }>();

  for (const recipe of recipes) {
    for (const ri of recipe.ingredients) {
      const key = ri.ingredientId;
      const existing = ingredientMap.get(key);
      if (existing) {
        existing.quantity += ri.quantity;
        if (!existing.recipes.includes(recipe.name)) existing.recipes.push(recipe.name);
      } else {
        ingredientMap.set(key, {
          name: ri.ingredient.name,
          quantity: ri.quantity,
          unit: ri.unit,
          recipes: [recipe.name],
        });
      }
    }
  }

  return {
    ingredients: Array.from(ingredientMap.values()),
    seasonings: [] as never[],
  };
}
