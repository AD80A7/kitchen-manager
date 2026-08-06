"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { createFeedback, deleteFeedback } from "@/lib/actions/feedbacks";
import { RECIPE_CATEGORIES, RECIPE_CATEGORY_COLORS } from "@/lib/constants";
import { toast } from "sonner";
import { Plus, Trash2, Star, MessageSquare } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

type Recipe = { id: string; name: string; category: string };
type FeedbackItem = {
  id: string; recipeId: string; cookDate: string; rating: number;
  reviewText: string | null; usageCount: number; suggestions: string | null;
  recipe: { name: string; category: string };
};

type Props = { recipes: Recipe[]; feedbacks: FeedbackItem[] };

export function FeedbacksClient({ recipes, feedbacks }: Props) {
  const [formRecipeId, setFormRecipeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [rating, setRating] = useState(3);
  const [usageCount, setUsageCount] = useState(1);
  // 记录哪些菜谱的评价已展开全部
  const [expandedRecipeIds, setExpandedRecipeIds] = useState<Set<string>>(new Set());

  function toggleExpanded(recipeId: string) {
    setExpandedRecipeIds((prev) => {
      const next = new Set(prev);
      if (next.has(recipeId)) next.delete(recipeId);
      else next.add(recipeId);
      return next;
    });
  }

  // 每个菜谱的评价，keyed by recipeId
  const fbByRecipe = new Map<string, FeedbackItem[]>();
  for (const fb of feedbacks) {
    if (!fbByRecipe.has(fb.recipeId)) fbByRecipe.set(fb.recipeId, []);
    fbByRecipe.get(fb.recipeId)!.push(fb);
  }

  // 层级：分类 → 所有菜谱（有评价的按最近评价时间在前，无评价的排后）
  type RecipeGroup = { recipe: Recipe; items: FeedbackItem[] };
  const categoryGroups: { category: string; recipes: RecipeGroup[] }[] = [];

  function buildRecipes(list: Recipe[]) {
    return list
      .map((r) => {
        const items = (fbByRecipe.get(r.id) || []).sort((a, b) => b.usageCount - a.usageCount);
        // 最近一次评价时间（用于排序，无评价的用极早时间排最后）
        const lastFeedback = items[0];
        const lastTime = lastFeedback ? new Date(lastFeedback.cookDate).getTime() : 0;
        return { recipe: r, items, lastTime };
      })
      .sort((a, b) => {
        // 有评价的按最近评价时间降序在前；无评价的排最后
        if (a.lastTime > 0 && b.lastTime > 0) return b.lastTime - a.lastTime;
        if (a.lastTime > 0) return -1;
        if (b.lastTime > 0) return 1;
        return a.recipe.name < b.recipe.name ? -1 : a.recipe.name > b.recipe.name ? 1 : 0;
      })
      .map(({ recipe, items }) => ({ recipe, items }));
  }

  for (const cat of [...(RECIPE_CATEGORIES as readonly string[])]) {
    const recipesInCat = recipes.filter((r) => r.category === cat);
    if (recipesInCat.length === 0) continue;
    categoryGroups.push({
      category: cat,
      recipes: buildRecipes(recipesInCat),
    });
  }

  // 未匹配新分类的菜谱归入「其他」
  const others = recipes.filter((r) => !(RECIPE_CATEGORIES as readonly string[]).includes(r.category));
  if (others.length > 0) {
    categoryGroups.push({
      category: "其他",
      recipes: buildRecipes(others),
    });
  }

  function starStr(n: number) {
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  // 跨环境一致的日期格式（避免 Node/浏览器 locale 差异导致 hydration 不匹配）
  function fmtDate(v: string | Date): string {
    const d = new Date(v);
    if (isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRecipeId) { toast.error("请选择菜谱"); return; }
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await createFeedback({
        recipeId: formRecipeId,
        cookDate: new Date(),
        rating,
        usageCount,
        reviewText: (formData.get("reviewText") as string) || undefined,
        suggestions: (formData.get("suggestions") as string) || undefined,
      });
      toast.success("点评已记录");
      setFormRecipeId(null);
      setRating(3);
      setUsageCount(1);
    } catch { toast.error("操作失败"); }
    finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteFeedback(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  const formRecipe = formRecipeId ? recipes.find((r) => r.id === formRecipeId) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<MessageSquare className="h-6 w-6 text-yellow-500" />}
        title="点评记录"
        description={`共 ${recipes.length} 道菜 · ${feedbacks.length} 条评价 · 点击菜谱卡片右上角「+」记录评价`}
      />

      {categoryGroups.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center py-8 text-muted-foreground">还没有任何菜谱，先添加菜谱后再记录点评</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {categoryGroups.map((group) => (
            <div key={group.category}>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className={RECIPE_CATEGORY_COLORS[group.category] || "bg-muted"}>{group.category}</Badge>
                <span className="text-sm text-muted-foreground">
                  {group.recipes.length} 道菜 · {group.recipes.reduce((s, r) => s + r.items.length, 0)} 条评价
                </span>
              </div>
              {/* 分类下的菜谱卡片：左右滑动 */}
              <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
                {group.recipes.map(({ recipe, items }) => (
                  <Card key={recipe.id} className="flex flex-col flex-shrink-0 w-72 snap-start">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base truncate">{recipe.name}</CardTitle>
                        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={() => { setFormRecipeId(recipe.id); setRating(3); setUsageCount(items.length + 1); }} title="记录点评">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 flex-1">
                      {items.length === 0 ? (
                        // 无评价：显示引导按钮，避免空白
                        <div className="flex flex-col items-center justify-center gap-2 py-6 flex-1">
                          <p className="text-sm text-muted-foreground">这道菜还没有点评</p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs h-7"
                            onClick={() => { setFormRecipeId(recipe.id); setRating(3); setUsageCount(1); }}
                          >
                            <Plus className="h-3 w-3 mr-1" />去评价
                          </Button>
                        </div>
                      ) : (
                        <>
                          {/* 最近一次评价优先展示 */}
                          <div key={items[0].id} className="border rounded-lg p-3 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-yellow-500 text-sm">{starStr(items[0].rating)}</span>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">第{items[0].usageCount}次</Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">{fmtDate(items[0].cookDate)}</span>
                                <button onClick={() => setDeleteId(items[0].id)} className="text-muted-foreground hover:text-red-500 transition-colors">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            {items[0].reviewText && <p className="text-sm">{items[0].reviewText}</p>}
                            {items[0].suggestions && <p className="text-xs text-muted-foreground">💡 建议：{items[0].suggestions}</p>}
                            {!items[0].reviewText && !items[0].suggestions && (
                              <p className="text-xs text-muted-foreground">无文字评价</p>
                            )}
                          </div>

                          {/* 第二条评价（若有） */}
                          {items[1] && (
                            <div key={items[1].id} className="border rounded-lg p-3 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-yellow-500 text-sm">{starStr(items[1].rating)}</span>
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">第{items[1].usageCount}次</Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground">{fmtDate(items[1].cookDate)}</span>
                                  <button onClick={() => setDeleteId(items[1].id)} className="text-muted-foreground hover:text-red-500 transition-colors">
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              {items[1].reviewText && <p className="text-sm line-clamp-2">{items[1].reviewText}</p>}
                              {items[1].suggestions && <p className="text-xs text-muted-foreground">💡 建议：{items[1].suggestions}</p>}
                            </div>
                          )}

                          {/* 超过 2 条：查看更多评价按钮 */}
                          {items.length > 2 && (
                            <>
                              {expandedRecipeIds.has(recipe.id) && (
                                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                                  {items.slice(2).map((fb) => (
                                    <div key={fb.id} className="border rounded-lg p-2.5 space-y-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-yellow-500 text-xs">{starStr(fb.rating)}</span>
                                          <Badge variant="secondary" className="text-[9px] px-1 py-0">第{fb.usageCount}次</Badge>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <span className="text-[10px] text-muted-foreground">{fmtDate(fb.cookDate)}</span>
                                          <button onClick={() => setDeleteId(fb.id)} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </div>
                                      {fb.reviewText && <p className="text-xs line-clamp-2">{fb.reviewText}</p>}
                                      {fb.suggestions && <p className="text-[10px] text-muted-foreground line-clamp-1">💡 {fb.suggestions}</p>}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full text-xs h-7"
                                onClick={() => toggleExpanded(recipe.id)}
                              >
                                {expandedRecipeIds.has(recipe.id) ? "收起评价" : `查看更多评价（${items.length - 2} 条）`}
                              </Button>
                            </>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 新增点评 Dialog */}
      <Dialog open={!!formRecipeId} onOpenChange={(o) => { if (!o) setFormRecipeId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>记录点评：{formRecipe?.name}</DialogTitle>
            <DialogDescription>记录这道菜的评分、次数和改进建议</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>评分（{rating}分）</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} className="text-2xl transition-colors">
                      <Star className={`h-6 w-6 ${n <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2">
                <Label>第几次做</Label>
                <Input type="number" min={1} value={usageCount} onChange={(e) => setUsageCount(parseInt(e.target.value) || 1)} />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reviewText">评价</Label>
              <Textarea id="reviewText" name="reviewText" placeholder="口味如何？有哪些可以改进的地方？" rows={3} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="suggestions">改进建议</Label>
              <Input id="suggestions" name="suggestions" placeholder="下次可以..." />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormRecipeId(null)}>取消</Button>
              <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>删除后无法恢复</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
