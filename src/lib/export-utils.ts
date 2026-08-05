// ==================== 导出工具函数 ====================
// 生成与导入格式一致的文本，支持复制或下载

export function exportIngredients(items: {
  name: string; icon: string; category: string; defaultUnit: string;
  preparationMethods: string | null; storageMethod: string | null;
  storageDuration: number | null; storageDurationUnit: string | null; notes: string | null;
}[]): string {
  return items.map((item) => {
    const lines: string[] = [];
    lines.push(`名称：${item.name}`);
    if (item.icon && item.icon !== "🥬") lines.push(`图标：${item.icon}`);
    lines.push(`分类：${item.category}`);
    lines.push(`默认单位：${item.defaultUnit}`);
    if (item.preparationMethods) {
      try {
        const methods = JSON.parse(item.preparationMethods) as string[];
        lines.push(`处理方式：${methods.join("、")}`);
      } catch {}
    }
    if (item.storageMethod) {
      lines.push(`保存方式：${item.storageMethod}`);
      if (item.storageDuration) {
        lines.push(`保存时长：${item.storageDuration}${item.storageDurationUnit || "天"}`);
      }
    }
    if (item.notes) lines.push(`备注：${item.notes}`);
    return lines.join("\n");
  }).join("\n\n");
}

export function exportSeasonings(items: {
  name: string; icon: string; category: string; unit: string;
  functionDescription: string | null; brand: string | null; source: string | null;
  storageMethod: string | null; storageDuration: number | null; storageDurationUnit: string | null; notes: string | null;
}[]): string {
  return items.map((item) => {
    const lines: string[] = [];
    lines.push(`名称：${item.name}`);
    if (item.icon && item.icon !== "🧂") lines.push(`图标：${item.icon}`);
    lines.push(`分类：${item.category}`);
    lines.push(`单位：${item.unit}`);
    if (item.brand) lines.push(`品牌：${item.brand}`);
    if (item.source) lines.push(`来源：${item.source}`);
    if (item.functionDescription) lines.push(`功能说明：${item.functionDescription}`);
    if (item.storageMethod) {
      lines.push(`保存方式：${item.storageMethod}`);
      if (item.storageDuration) {
        lines.push(`保存时长：${item.storageDuration}${item.storageDurationUnit || "天"}`);
      }
    }
    if (item.notes) lines.push(`备注：${item.notes}`);
    return lines.join("\n");
  }).join("\n\n");
}

export function exportKitchenware(items: {
  name: string; icon: string; category: string; unit: string;
  remainingQuantity: number; description: string | null; notes: string | null;
}[]): string {
  return items.map((item) => {
    const lines: string[] = [];
    lines.push(`名称：${item.name}`);
    if (item.icon && item.icon !== "🔧") lines.push(`图标：${item.icon}`);
    lines.push(`分类：${item.category}`);
    lines.push(`单位：${item.unit}`);
    lines.push(`个数：${item.remainingQuantity}`);
    if (item.description) lines.push(`用途：${item.description}`);
    if (item.notes) lines.push(`备注：${item.notes}`);
    return lines.join("\n");
  }).join("\n\n");
}

export function exportRecipe(recipe: {
  name: string; category: string; difficulty: number;
  totalTimeMinutes: number; servings: number; description: string | null; tags: string | null;
  ingredients: { ingredient: { name: string }; quantity: number; unit: string; notes: string | null }[];
  seasonings: { seasoning: { name: string }; quantity: number; unit: string }[];
  steps: { phase: string; stepOrder: number; description: string; durationMinutes: number | null; tips: string | null }[];
}): string {
  const lines: string[] = [];
  lines.push(`菜名：${recipe.name}`);
  lines.push(`分类：${recipe.category}`);
  lines.push(`难度：${recipe.difficulty}`);
  lines.push(`耗时：${recipe.totalTimeMinutes}分钟`);
  lines.push(`份量：${recipe.servings}人份`);
  if (recipe.tags) {
    try {
      const tags = JSON.parse(recipe.tags) as string[];
      if (tags.length > 0) lines.push(`标签：${tags.join("、")}`);
    } catch {}
  }
  if (recipe.description) lines.push(`简介：${recipe.description}`);

  // 食材
  if (recipe.ingredients.length > 0) {
    const ingStr = recipe.ingredients
      .map((i) => `${i.ingredient.name} ${i.quantity === 0 && (i.unit === "少许" || i.unit === "适量") ? i.unit : `${i.quantity} ${i.unit}`}${i.notes ? `（${i.notes}）` : ""}`)
      .join("，");
    lines.push(`食材：${ingStr}`);
  }

  // 调料
  if (recipe.seasonings.length > 0) {
    const seaStr = recipe.seasonings
      .map((s) => `${s.seasoning.name} ${s.quantity === 0 && (s.unit === "少许" || s.unit === "适量") ? s.unit : `${s.quantity} ${s.unit}`}`)
      .join("，");
    lines.push(`调料：${seaStr}`);
  }

  // 步骤（按阶段分组）
  lines.push("步骤：");
  const phases = ["食材预处理", "调料预调", "烹饪过程", "出锅收尾"];
  for (const phase of phases) {
    const phaseSteps = recipe.steps
      .filter((s) => s.phase === phase)
      .sort((a, b) => a.stepOrder - b.stepOrder);
    if (phaseSteps.length === 0) continue;
    lines.push(`${phase}：`);
    for (const step of phaseSteps) {
      const timeStr = step.durationMinutes ? `（${step.durationMinutes}分钟）` : "";
      lines.push(`${step.stepOrder}. ${step.description}${timeStr}`);
    }
  }

  // 收集所有小贴士
  const allTips = recipe.steps
    .filter((s) => s.tips)
    .map((s) => s.tips!)
    .join("；");
  if (allTips) lines.push(`小贴士：${allTips}`);

  return lines.join("\n");
}

/** 复制到剪贴板并提示 */
export async function copyToClipboard(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    return { success: true, message: `${label}已复制到剪贴板` };
  } catch {
    return { success: false, message: "复制失败，请手动复制" };
  }
}

/** 下载为文本文件 */
export function downloadAsFile(text: string, filename: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
