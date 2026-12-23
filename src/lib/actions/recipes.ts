"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { normalizeRecipeTag } from "@/lib/constants";

export type RecipeData = {
  name: string;
  category: string;
  description?: string;
  difficulty: number;
  totalTimeMinutes: number;
  servings: number;
  isFavorite: boolean;
  imageUrl?: string;
  tags?: string;
};

export type RecipeIngredientData = {
  ingredientId: string;
  quantity: number;
  unit: string;
  notes?: string;
};

export type RecipeStepData = {
  stepOrder: number;
  phase: string;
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
  const db = getDb();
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
  const db = getDb();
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

/**
 * The form state may carry DB-only fields (id / recipeId / recipe_id) from
 * editRecipe. Prisma's nested `create` rejects those, causing a 500.
 * Strip to only the fields Prisma accepts.
 */
function cleanIngredientInputs(items: RecipeIngredientData[]) {
  return items.map(({ ingredientId, quantity, unit, notes }) => ({
    ingredientId,
    quantity,
    unit,
    notes: notes ?? null,
  }));
}

function cleanStepInputs(items: RecipeStepData[]) {
  return items.map(({ stepOrder, phase, description, durationMinutes, tips }) => ({
    stepOrder,
    phase,
    description,
    durationMinutes: durationMinutes ?? null,
    tips: tips ?? null,
  }));
}

function cleanSeasoningInputs(items: RecipeSeasoningData[]) {
  return items.map(({ seasoningId, quantity, unit }) => ({
    seasoningId,
    quantity,
    unit,
  }));
}

export async function createRecipe(
  data: RecipeData,
  ingredients: RecipeIngredientData[],
  steps: RecipeStepData[],
  seasonings: RecipeSeasoningData[]
) {
  const db = getDb();
  const recipe = await db.recipe.create({
    data: {
      ...data,
      ingredients: { create: cleanIngredientInputs(ingredients) },
      steps: { create: cleanStepInputs(steps) },
      seasonings: { create: cleanSeasoningInputs(seasonings) },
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
  const db = getDb();
  // Delete old relations and recreate atomically. If any step fails,
  // nothing is committed — the recipe's relations are never left empty.
  await db.$transaction([
    db.recipeIngredient.deleteMany({ where: { recipeId: id } }),
    db.recipeStep.deleteMany({ where: { recipeId: id } }),
    db.recipeSeasoning.deleteMany({ where: { recipeId: id } }),
    db.recipe.update({
      where: { id },
      data: {
        ...data,
        ingredients: { create: cleanIngredientInputs(ingredients) },
        steps: { create: cleanStepInputs(steps) },
        seasonings: { create: cleanSeasoningInputs(seasonings) },
      },
    }),
  ]);

  revalidatePath("/recipes");
  revalidatePath(`/recipes/${id}`);
  return db.recipe.findUnique({ where: { id } });
}

export async function deleteRecipe(id: string) {
  const db = getDb();
  await db.recipe.delete({ where: { id } });
  revalidatePath("/recipes");
}

export async function toggleFavorite(id: string, current: boolean) {
  const db = getDb();
  await db.recipe.update({ where: { id }, data: { isFavorite: !current } });
  revalidatePath("/recipes");
}

type ParsedRecipeImport = {
  name: string;
  category: string;
  description?: string;
  difficulty: number;
  totalTimeMinutes: number;
  servings: number;
  tags?: string;
  ingredients: { name: string; quantity: number; unit: string }[];
  seasonings: { name: string; quantity: number; unit: string }[];
  steps: { phase: string; description: string; durationMinutes: number }[];
  tips?: string;
};

/**
 * Directly import a recipe from parsed text data.
 * Auto-matches ingredient/seasoning names to existing records, creates new ones if needed.
 */
export async function directImportRecipe(data: ParsedRecipeImport) {
  const db = getDb();
  // Match or create ingredients
  const ingredientIds: Record<string, string> = {};
  const ingredientNotes: Record<string, string> = {};
  for (const ing of data.ingredients) {
    let existing = await db.ingredient.findFirst({ where: { name: ing.name } });
    if (!existing) {
      existing = await db.ingredient.create({
        data: { name: ing.name, category: "叶菜类", defaultUnit: ing.unit || "个", icon: "🥬" },
      });
    }
    ingredientIds[ing.name] = existing.id;
    if (existing.preparationMethods) {
      try { ingredientNotes[ing.name] = (JSON.parse(existing.preparationMethods) as string[]).join("、"); } catch {}
    }
  }

  // Match or create seasonings
  const seasoningIds: Record<string, string> = {};
  for (const sea of data.seasonings) {
    let existing = await db.seasoning.findFirst({ where: { name: sea.name } });
    if (!existing) {
      existing = await db.seasoning.create({
        data: { name: sea.name, category: "基础调味类", unit: sea.unit || "勺", icon: "🧂", remainingQuantity: 1 },
      });
    }
    seasoningIds[sea.name] = existing.id;
  }

  // Create recipe with all relations
  const recipe = await db.recipe.create({
    data: {
      name: data.name,
      category: data.category || "荤菜",
      description: data.description || null,
      difficulty: data.difficulty || 3,
      totalTimeMinutes: data.totalTimeMinutes || 30,
      servings: data.servings || 2,
      isFavorite: false,
      tags: data.tags
        ? JSON.stringify(data.tags.split(/[,，、/]+/).map((t) => normalizeRecipeTag(t.trim())).filter((t): t is string => !!t))
        : null,
      ingredients: {
        create: data.ingredients.map((ing) => ({
          ingredientId: ingredientIds[ing.name],
          quantity: ing.quantity,
          unit: ing.unit,
          notes: ingredientNotes[ing.name] || null,
        })),
      },
      seasonings: {
        create: data.seasonings.map((sea) => ({
          seasoningId: seasoningIds[sea.name],
          quantity: sea.quantity,
          unit: sea.unit,
        })),
      },
      steps: {
        create: data.steps.map((step, i) => ({
          stepOrder: i + 1,
          phase: step.phase || "烹饪过程",
          description: step.description,
          durationMinutes: step.durationMinutes || null,
          tips: i === data.steps.length - 1 && data.tips ? data.tips : null,
        })),
      },
    },
  });

  revalidatePath("/recipes");
  revalidatePath("/ingredients");
  revalidatePath("/seasonings");
  return recipe;
}
