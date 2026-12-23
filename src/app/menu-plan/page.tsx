import { getDb } from "@/lib/db";
import { MenuPlanClient } from "@/components/kitchen/MenuPlanClient";

export const dynamic = "force-dynamic";

export default async function MenuPlanPage() {
  const db = getDb();
  const [recipes, plans] = await Promise.all([
    db.recipe.findMany({
      include: {
        ingredients: { include: { ingredient: true } },
        seasonings: { include: { seasoning: true } },
      },
    }),
    db.menuPlan.findMany({ orderBy: { date: "desc" } }),
  ]);

  return <MenuPlanClient recipes={recipes} plans={plans as any} />;
}
