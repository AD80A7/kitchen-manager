import { getDb } from "@/lib/db";
import { RecipeListClient } from "@/components/kitchen/RecipeListClient";

export const dynamic = "force-dynamic";

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const db = getDb();
  const { category } = await searchParams;

  const recipes = await db.recipe.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      ingredients: { include: { ingredient: true } },
      steps: { orderBy: { stepOrder: "asc" } },
    },
  });

  return <div className="space-y-6"><RecipeListClient recipes={recipes} initialCategory={category} /></div>;
}
