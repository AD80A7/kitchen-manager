import { getDb } from "@/lib/db";
import { ShoppingListClient } from "@/components/kitchen/ShoppingListClient";

export const dynamic = "force-dynamic";

export default async function ShoppingListPage() {
  const db = getDb();
  const [plans, lists] = await Promise.all([
    db.menuPlan.findMany({ orderBy: { date: "desc" } }),
    db.shoppingList.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
  ]);

  return <ShoppingListClient plans={plans as any} lists={lists as any} />;
}
