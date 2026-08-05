"use client";

import { ExportButton } from "@/components/ui/export-button";
import { exportRecipe } from "@/lib/export-utils";

type Props = {
  recipe: Parameters<typeof exportRecipe>[0];
};

export function RecipeExportButton({ recipe }: Props) {
  const text = exportRecipe(recipe);
  return <ExportButton text={text} filename={`${recipe.name}.txt`} label="导出菜谱" />;
}
