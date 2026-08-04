import { db } from "@/lib/db";
import { IngredientsClient } from "@/components/kitchen/IngredientsClient";

export const dynamic = "force-dynamic";

export default async function IngredientsPage() {
  const items = await db.ingredient.findMany({ orderBy: { createdAt: "desc" } });
  return <div className="space-y-6"><IngredientsClient items={items} /></div>;
}
