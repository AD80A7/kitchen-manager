import { getDb } from "@/lib/db";
import { SeasoningCombosClient } from "@/components/kitchen/SeasoningCombosClient";

export const dynamic = "force-dynamic";

export default async function SeasoningCombosPage() {
  const db = getDb();
  const [combos, seasonings] = await Promise.all([
    db.seasoningCombo.findMany({ orderBy: { createdAt: "desc" } }),
    db.seasoning.findMany({ select: { id: true, name: true, icon: true, category: true } }),
  ]);

  return <div className="space-y-6"><SeasoningCombosClient combos={combos} seasonings={seasonings} /></div>;
}
