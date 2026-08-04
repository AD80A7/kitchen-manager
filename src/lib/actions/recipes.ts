"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type RecipeData = {
  name: string;
  category: string;
  description?: string;
  difficulty: number;
  totalTimeMinutes: number;
  servings: number;
  isFavorite: boolean;
};

export type RecipeIngredientData = {
  ingredientId: string;
  quantity: number;
  unit: string;
  notes?: string;
};

export type RecipeStepData = {
  stepOrder: number;
  description: string;
  durationMinutes?: number | null;
  tips?: string;
};

export type RecipeSeasoningData = {
  seasoningId: string;
  quantity: number;
  unit: string;
};

export async function getRecipes() {
  return db.recipe.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      ingredients: { include: { ingredient: true } },
      steps: { orderBy: { stepOrder: "asc" } },
      seasonings: { include: { seasoning: true } },
    },
  });
}

export async function getRecipe(id: string) {
  return db.recipe.findUnique({
    where: { id },
    include: {
      ingredients: { include: { ingredient: true } },
      steps: { orderBy: { stepOrder: "asc" } },
      seasonings: { include: { seasoning: true } },
      feedbacks: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function createRecipe(
  data: RecipeData,
  ingredients: RecipeIngredientData[],
  steps: RecipeStepData[],
  seasonings: RecipeSeasoningData[]
) {
  const recipe = await db.recipe.create({
    data: {
      ...data,
      ingredients: { create: ingredients },
      steps: { create: steps },
      seasonings: { create: seasonings },
    },
  });
  revalidatePath("/recipes");
  return recipe;
}

export async function updateRecipe(
  id: string,
  data: RecipeData,
  ingredients: RecipeIngredientData[],
  steps: RecipeStepData[],
  seasonings: RecipeSeasoningData[]
) {
  // Delete old relations
  await db.recipeIngredient.deleteMany({ where: { recipeId: id } });
  await db.recipeStep.deleteMany({ where: { recipeId: id } });
  await db.recipeSeasoning.deleteMany({ where: { recipeId: id } });

  const recipe = await db.recipe.update({
    where: { id },
    data: {
      ...data,
      ingredients: { create: ingredients },
      steps: { create: steps },
      seasonings: { create: seasonings },
    },
  });
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${id}`);
  return recipe;
}

export async function deleteRecipe(id: string) {
  await db.recipe.delete({ where: { id } });
  revalidatePath("/recipes");
}

export async function toggleFavorite(id: string, current: boolean) {
  await db.recipe.update({ where: { id }, data: { isFavorite: !current } });
  revalidatePath("/recipes");
}
