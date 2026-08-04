import { db } from "@/lib/db";
import { RecipeListClient } from "@/components/kitchen/RecipeListClient";

export const dynamic = "force-dynamic";

export default async function RecipesPage() {
  const recipes = await db.recipe.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      ingredients: { include: { ingredient: true } },
      steps: { orderBy: { stepOrder: "asc" } },
    },
  });

  return <div className="space-y-6"><RecipeListClient recipes={recipes} /></div>;
}
