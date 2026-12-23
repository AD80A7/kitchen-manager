import { getDb } from "@/lib/db";
import { FeedbacksClient } from "@/components/kitchen/FeedbacksClient";

export const dynamic = "force-dynamic";

export default async function FeedbacksPage() {
  const db = getDb();
  const [recipes, feedbacks] = await Promise.all([
    db.recipe.findMany({ select: { id: true, name: true, category: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
    db.feedback.findMany({
      orderBy: { createdAt: "desc" },
      include: { recipe: { select: { name: true, category: true } } },
    }),
  ]);

  return <FeedbacksClient recipes={recipes} feedbacks={feedbacks as any} />;
}
