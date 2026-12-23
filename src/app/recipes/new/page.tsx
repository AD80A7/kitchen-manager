import { getDb } from "@/lib/db";
import { RecipeForm } from "@/components/kitchen/RecipeForm";

export const dynamic = "force-dynamic";

export default async function NewRecipePage() {
  const db = getDb();
  const [ingredients, seasonings] = await Promise.all([
    db.ingredient.findMany({ select: { id: true, name: true, defaultUnit: true, preparationMethods: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
    db.seasoning.findMany({ select: { id: true, name: true, icon: true, unit: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
  ]);

  return <RecipeForm ingredients={ingredients} seasonings={seasonings} editRecipe={null} />;
}
