import { db } from "@/lib/db";
import { FeedbacksClient } from "@/components/kitchen/FeedbacksClient";

export const dynamic = "force-dynamic";

export default async function FeedbacksPage() {
  const [recipes, feedbacks] = await Promise.all([
    db.recipe.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.feedback.findMany({
      orderBy: { createdAt: "desc" },
      include: { recipe: { select: { name: true } } },
    }),
  ]);

  return <FeedbacksClient recipes={recipes} feedbacks={feedbacks as any} />;
}
