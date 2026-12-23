"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type FeedbackData = {
  recipeId: string;
  cookDate: Date;
  rating: number;
  reviewText?: string;
  usageCount: number;
  suggestions?: string;
};

export async function getFeedbacks() {
  const db = getDb();
  return db.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: { recipe: { select: { name: true } } },
  });
}

export async function createFeedback(data: FeedbackData) {
  const db = getDb();
  await db.feedback.create({ data });
  revalidatePath("/feedbacks");
  revalidatePath(`/recipes/${data.recipeId}`);
}

export async function deleteFeedback(id: string) {
  const db = getDb();
  await db.feedback.delete({ where: { id } });
  revalidatePath("/feedbacks");
}
