import { getDb } from "@/lib/db";
import { SeasoningsClient } from "@/components/kitchen/SeasoningsClient";

export const dynamic = "force-dynamic";

export default async function SeasoningsPage() {
  const db = getDb();
  const items = await db.seasoning.findMany({ orderBy: { createdAt: "desc" } });
  return <div className="space-y-6"><SeasoningsClient items={items} /></div>;
}
