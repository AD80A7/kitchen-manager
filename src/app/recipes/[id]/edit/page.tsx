import { getDb } from "@/lib/db";
import { RecipeForm } from "@/components/kitchen/RecipeForm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const db = getDb();
  const { id } = await params;
  const [recipe, ingredients, seasonings] = await Promise.all([
    db.recipe.findUnique({
      where: { id },
      include: {
        ingredients: true,
        steps: { orderBy: { stepOrder: "asc" } },
        seasonings: true,
      },
    }),
    db.ingredient.findMany({ select: { id: true, name: true, defaultUnit: true, preparationMethods: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
    db.seasoning.findMany({ select: { id: true, name: true, icon: true, unit: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
  ]);

  if (!recipe) notFound();

  return <RecipeForm ingredients={ingredients} seasonings={seasonings} editRecipe={recipe} />;
}
