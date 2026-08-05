"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { createMenuPlan, deleteMenuPlan, toggleMenuPlanCompleted } from "@/lib/actions/menu-plans";
import { RECIPE_CATEGORIES, RECIPE_CATEGORY_COLORS, RECIPE_TAG_OPTIONS, DIFFICULTY_MAP, DIFFICULTY_COLORS } from "@/lib/constants";
import { toast } from "sonner";
import { Plus, Trash2, Printer, X, CheckCircle2, Circle, CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

type RecipeItem = {
  id: string; name: string; category: string; difficulty: number;
  totalTimeMinutes: number; servings: number; tags: string | null;
  ingredients: { ingredient: { name: string }; quantity: number; unit: string }[];
  seasonings: { seasoning: { id: string; name: string; icon: string }; quantity: number; unit: string }[];
};

type PlanItem = {
  id: string; name: string; date: string; mealType: string;
  recipeIds: string; notes: string | null; completed: boolean;
};

type Props = { recipes: RecipeItem[]; plans: PlanItem[] };

const MEAL_TYPES = ["早餐", "午餐", "晚餐"];

export function MenuPlanClient({ recipes, plans }: Props) {
  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([]);
  const [planName, setPlanName] = useState("");
  const [mealType, setMealType] = useState("午餐");
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 筛选器：难度 / 分类 / 标签
  const [diffFilter, setDiffFilter] = useState("全部");
  const [catFilter, setCatFilter] = useState("全部");
  const [tagFilter, setTagFilter] = useState("全部");

  // 筛选后按分类分组
  const filtered = recipes.filter((r) => {
    if (diffFilter !== "全部" && r.difficulty !== parseInt(diffFilter)) return false;
    if (catFilter !== "全部" && r.category !== catFilter) return false;
    if (tagFilter !== "全部") {
      let tags: string[] = [];
      try { tags = r.tags ? JSON.parse(r.tags) : []; } catch {}
      if (!tags.includes(tagFilter)) return false;
    }
    return true;
  });

  const grouped = RECIPE_CATEGORIES.map((c) => ({
    category: c,
    items: filtered.filter((r) => r.category === c),
  })).filter((g) => g.items.length > 0);

  function toggleRecipe(id: string) {
    setSelectedRecipes((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  async function handleCreatePlan() {
    if (selectedRecipes.length === 0) { toast.error("请至少选择一道菜"); return; }
    if (!planName.trim()) { toast.error("请输入计划名称"); return; }
    setLoading(true);
    try {
      await createMenuPlan({
        name: planName,
        date: new Date(),
        mealType,
        recipeIds: JSON.stringify(selectedRecipes),
      });
      toast.success("计划已创建");
      setPlanName("");
      setSelectedRecipes([]);
    } catch { toast.error("创建失败"); }
    finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteMenuPlan(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  async function handleToggleCompleted(plan: PlanItem) {
    try {
      await toggleMenuPlanCompleted(plan.id, plan.completed);
      toast.success(plan.completed ? "已取消完成" : "已标记完成");
    } catch { toast.error("操作失败"); }
  }

  function getPlanRecipes(plan: PlanItem): RecipeItem[] {
    try {
      const ids: string[] = JSON.parse(plan.recipeIds);
      return ids.map((id) => recipes.find((r) => r.id === id)).filter(Boolean) as RecipeItem[];
    } catch { return []; }
  }

  function getTotalTime(recipeIds: string[]): number {
    return recipeIds.reduce((sum, id) => {
      const r = recipes.find((x) => x.id === id);
      return sum + (r?.totalTimeMinutes || 0);
    }, 0);
  }

  // Print handler
  function handlePrint() {
    window.print();
  }

  function selectedRecipeCount(category: string): number {
    return grouped.find((g) => g.category === category)?.items.filter((r) => selectedRecipes.includes(r.id)).length || 0;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<CalendarDays className="h-6 w-6 text-blue-500" />}
        title="菜单安排"
        description="按分类挑选菜谱、安排菜单、导出打印"
        actions={
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />打印
          </Button>
        }
      />

      {/* 创建新计划 */}
      <Card>
        <CardHeader><CardTitle className="text-lg">创建新计划</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="planName">计划名称</Label>
              <Input id="planName" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="如：周末家宴" />
            </div>
            <div className="w-32">
              <Label>餐别</Label>
              <Select value={mealType} onValueChange={setMealType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MEAL_TYPES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">
              选择菜谱（<span className="text-primary">{selectedRecipes.length}</span>道已选，
              总耗时约<span className="text-primary">{getTotalTime(selectedRecipes)}</span>分钟）
            </Label>
            <Button onClick={handleCreatePlan} disabled={loading}>
              <Plus className="h-4 w-4 mr-2" />创建计划
            </Button>
          </div>

          {/* 筛选器 */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">难度</Label>
              <Select value={diffFilter} onValueChange={setDiffFilter}>
                <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  {[1, 2, 3, 4, 5].map((d) => <SelectItem key={d} value={String(d)}>{DIFFICULTY_MAP[d]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">分类</Label>
              <Select value={catFilter} onValueChange={setCatFilter}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  {RECIPE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">标签</Label>
              <Select value={tagFilter} onValueChange={setTagFilter}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  {RECIPE_TAG_OPTIONS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {(diffFilter !== "全部" || catFilter !== "全部" || tagFilter !== "全部") && (
              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => { setDiffFilter("全部"); setCatFilter("全部"); setTagFilter("全部"); }}>
                <X className="h-3 w-3 mr-1" />清除筛选
              </Button>
            )}
            <span className="text-xs text-muted-foreground ml-auto">共 {filtered.length} 道</span>
          </div>

          {/* 按分类分组的小表格 */}
          {grouped.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">没有匹配的菜谱</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {grouped.map((group) => (
                <Card key={group.category} className="border">
                  <CardHeader className="py-2 px-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className={RECIPE_CATEGORY_COLORS[group.category]}>{group.category}</Badge>
                      <span className="text-xs text-muted-foreground">已选 {selectedRecipeCount(group.category)} / {group.items.length}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-8"></TableHead>
                          <TableHead>菜名</TableHead>
                          <TableHead className="text-center">难度</TableHead>
                          <TableHead className="text-center">耗时</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {group.items.map((r) => (
                          <TableRow key={r.id} className={`cursor-pointer ${selectedRecipes.includes(r.id) ? "bg-accent" : ""}`} onClick={() => toggleRecipe(r.id)}>
                            <TableCell><Checkbox checked={selectedRecipes.includes(r.id)} onCheckedChange={() => toggleRecipe(r.id)} onClick={(e) => e.stopPropagation()} /></TableCell>
                            <TableCell>
                              <span className="font-medium">{r.name}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {(() => { try { return r.tags ? (JSON.parse(r.tags) as string[]) : []; } catch { return []; } })().map((t) => (
                                  <Badge key={t} variant="outline" className="text-[10px] px-1 py-0">{t}</Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="text-center"><Badge variant="secondary" className={DIFFICULTY_COLORS[r.difficulty]}>{DIFFICULTY_MAP[r.difficulty]}</Badge></TableCell>
                            <TableCell className="text-center text-xs">{r.totalTimeMinutes}分钟</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 已有计划 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">已有计划</CardTitle>
            <span className="text-sm text-muted-foreground">共 {plans.length} 个 · 已完成 {plans.filter((p) => p.completed).length} 个</span>
          </div>
        </CardHeader>
        <CardContent>
          {plans.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">还没有创建任何计划</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>计划名称</TableHead>
                    <TableHead>餐别</TableHead>
                    <TableHead className="text-center">菜数</TableHead>
                    <TableHead className="text-center">总耗时</TableHead>
                    <TableHead className="hidden md:table-cell">菜品</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plans.map((plan) => {
                    const planRecipes = getPlanRecipes(plan);
                    const sortedPlanRecipes = [...planRecipes].sort((a, b) => a.difficulty - b.difficulty || a.totalTimeMinutes - b.totalTimeMinutes);
                    return (
                      <React.Fragment key={plan.id}>
                        <TableRow className={plan.completed ? "opacity-60" : ""}>
                          <TableCell>
                            <button onClick={() => handleToggleCompleted(plan)} className="hover:scale-110 transition-transform" title={plan.completed ? "标记为未完成" : "标记为已完成"}>
                              {plan.completed
                                ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                                : <Circle className="h-5 w-5 text-muted-foreground" />}
                            </button>
                          </TableCell>
                          <TableCell>
                            <span className={`font-medium ${plan.completed ? "line-through text-muted-foreground" : ""}`}>{plan.name}</span>
                            <div className="text-xs text-muted-foreground">
                              {plan.completed ? "已完成" : "未完成"} · {new Date(plan.date).toLocaleDateString("zh-CN")}
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="secondary" className="text-xs">{plan.mealType}</Badge></TableCell>
                          <TableCell className="text-center">{planRecipes.length}道</TableCell>
                          <TableCell className="text-center text-xs">约{getTotalTime(JSON.parse(plan.recipeIds))}分钟</TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex flex-wrap gap-1 max-w-md">
                              {sortedPlanRecipes.map((r) => (
                                <Badge key={r.id} variant="outline" className="text-[10px] px-1.5 py-0">{r.name}</Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => setDeleteId(plan.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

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

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          nav, button, .no-print { display: none !important; }
          body { font-size: 12pt; }
          .print-only { display: block !important; }
        }
      `}</style>
    </div>
  );
}
