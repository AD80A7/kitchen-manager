"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { createMenuPlan, deleteMenuPlan } from "@/lib/actions/menu-plans";
import { createShoppingList } from "@/lib/actions/shopping-lists";
import { toast } from "sonner";
import { Plus, Trash2, Shuffle, Printer, ShoppingCart, Clock, Signal, ChevronDown, ChevronUp } from "lucide-react";

type RecipeItem = {
  id: string; name: string; category: string; difficulty: number;
  totalTimeMinutes: number; servings: number;
  ingredients: { ingredient: { name: string }; quantity: number; unit: string }[];
  seasonings: { seasoning: { id: string; name: string; icon: string }; quantity: number; unit: string }[];
};

type PlanItem = {
  id: string; name: string; date: string; mealType: string;
  recipeIds: string; notes: string | null;
};

type Props = { recipes: RecipeItem[]; plans: PlanItem[] };

const MEAL_TYPES = ["早餐", "午餐", "晚餐"];
const DIFFICULTY_MAP: Record<number, string> = { 1: "超简单", 2: "简单", 3: "中等", 4: "较难", 5: "复杂" };

export function MenuPlanClient({ recipes, plans }: Props) {
  const [selectedRecipes, setSelectedRecipes] = useState<string[]>([]);
  const [planName, setPlanName] = useState("");
  const [mealType, setMealType] = useState("午餐");
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [randomCount, setRandomCount] = useState(3);
  const [sortOrder, setSortOrder] = useState<"difficulty" | "time" | "none">("difficulty");
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>([]);

  // Sort recipes
  const sortedRecipes = [...recipes].sort((a, b) => {
    if (sortOrder === "difficulty") return a.difficulty - b.difficulty;
    if (sortOrder === "time") return a.totalTimeMinutes - b.totalTimeMinutes;
    return 0;
  });

  function toggleRecipe(id: string) {
    setSelectedRecipes((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function randomSelect() {
    const available = recipes.filter((r) => !selectedRecipes.includes(r.id));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const newSelected = [...selectedRecipes, ...shuffled.slice(0, randomCount).map((r) => r.id)];
    setSelectedRecipes(newSelected.slice(0, selectedRecipes.length + randomCount));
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">菜单安排</h1>
          <p className="text-muted-foreground">安排菜单顺序、随机生成、导出打印</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />打印
          </Button>
        </div>
      </div>

      <Tabs defaultValue="plan">
        <TabsList>
          <TabsTrigger value="plan">计划管理</TabsTrigger>
          <TabsTrigger value="generate">随机搭配</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="space-y-4 pt-4">
          {/* Create new plan */}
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

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    选择菜谱（{selectedRecipes.length}道已选，
                    总耗时约{getTotalTime(selectedRecipes)}分钟）
                  </Label>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">排序：</Label>
                    <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as any)}>
                      <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="difficulty">按难度</SelectItem>
                        <SelectItem value="time">按耗时</SelectItem>
                        <SelectItem value="none">默认</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="border rounded-lg max-h-64 overflow-y-auto">
                  {sortedRecipes.map((r) => (
                    <label key={r.id} className={`flex items-center gap-3 p-2 hover:bg-accent cursor-pointer ${selectedRecipes.includes(r.id) ? "bg-accent" : ""}`}>
                      <Checkbox checked={selectedRecipes.includes(r.id)} onCheckedChange={() => toggleRecipe(r.id)} />
                      <div className="flex-1">
                        <span className="font-medium">{r.name}</span>
                        <div className="flex gap-2 text-xs text-muted-foreground">
                          <span>{r.category}</span>
                          <span>·</span>
                          <span><Clock className="h-3 w-3 inline" /> {r.totalTimeMinutes}min</span>
                          <span>·</span>
                          <span><Signal className="h-3 w-3 inline" /> {DIFFICULTY_MAP[r.difficulty]}</span>
                          <span>·</span>
                          <span>{r.servings}人份</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <Button onClick={handleCreatePlan} disabled={loading}>
                <Plus className="h-4 w-4 mr-2" />创建计划
              </Button>
            </CardContent>
          </Card>

          {/* Existing plans */}
          <Card>
            <CardHeader><CardTitle className="text-lg">已有计划</CardTitle></CardHeader>
            <CardContent>
              {plans.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">还没有创建任何计划</p>
              ) : (
                <div className="space-y-4">
                  {plans.map((plan) => {
                    const planRecipes = getPlanRecipes(plan);
                    const sortedPlanRecipes = [...planRecipes].sort((a, b) => a.difficulty - b.difficulty || a.totalTimeMinutes - b.totalTimeMinutes);
                    return (
                      <Card key={plan.id} className="border">
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h3 className="font-semibold">{plan.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {plan.mealType} · {planRecipes.length}道菜 · 总计约{getTotalTime(JSON.parse(plan.recipeIds))}分钟
                              </p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setDeleteId(plan.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>

                          <div className="space-y-1 mb-3">
                            {sortedPlanRecipes.map((r, idx) => (
                              <div key={r.id} className="flex items-center gap-2 text-sm py-1">
                                <Badge variant="secondary" className="w-6 h-6 rounded-full flex items-center justify-center p-0 text-xs">
                                  {idx + 1}
                                </Badge>
                                <span className="flex-1">{r.name}</span>
                                <span className="text-xs text-muted-foreground">{DIFFICULTY_MAP[r.difficulty]} · {r.totalTimeMinutes}分钟</span>
                              </div>
                            ))}
                          </div>

                          {plan.notes && <p className="text-sm text-muted-foreground mb-3">📝 {plan.notes}</p>}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate" className="space-y-4 pt-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">随机搭配</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-32">
                  <Label>选择数量</Label>
                  <Input type="number" min={1} max={recipes.length} value={randomCount} onChange={(e) => setRandomCount(parseInt(e.target.value) || 1)} />
                </div>
                <Button onClick={randomSelect} className="mt-6">
                  <Shuffle className="h-4 w-4 mr-2" />随机选择
                </Button>
                <Button variant="outline" onClick={() => setSelectedRecipes([])} className="mt-6">
                  清空选择
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">将在未选中的菜谱中随机挑选 {randomCount} 道</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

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
