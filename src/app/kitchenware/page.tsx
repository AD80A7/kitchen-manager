import { db } from "@/lib/db";
import { KitchenwareClient } from "@/components/kitchen/KitchenwareClient";

export const dynamic = "force-dynamic";

export default async function KitchenwarePage() {
  const items = await db.kitchenware.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <KitchenwareClient items={items} />
    </div>
  );
}
