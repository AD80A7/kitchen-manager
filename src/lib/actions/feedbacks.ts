"use server";

import { db } from "@/lib/db";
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
  return db.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: { recipe: { select: { name: true } } },
  });
}

export async function createFeedback(data: FeedbackData) {
  await db.feedback.create({ data });
  revalidatePath("/feedbacks");
  revalidatePath(`/recipes/${data.recipeId}`);
}

export async function deleteFeedback(id: string) {
  await db.feedback.delete({ where: { id } });
  revalidatePath("/feedbacks");
}
